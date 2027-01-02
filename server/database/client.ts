import { db, getDatabaseConfigIssue, isDatabaseConfigured, pool } from '../../src/db/index.ts';
import * as schema from '../../src/db/schema.ts';
import { AppError, conflict, internalError } from '../utils/errors.ts';
import { logger } from '../utils/logger.ts';

export { db, getDatabaseConfigIssue, isDatabaseConfigured, pool, schema };

export type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type DbExecutor = typeof db | DbTransaction;

export type DbUnavailableReason =
  | 'not_configured'
  | 'invalid_config'
  | 'missing_tcp_password'
  | 'auth_failed'
  | 'connection_failed';

const DB_NOT_CONFIGURED_CODES = new Set(['DB_NOT_CONFIGURED']);

const DB_INVALID_CONFIG_CODES = new Set(['DB_INVALID_CONFIG']);

const DB_AUTH_CODES = new Set(['28P01', '28000']);

const DB_CONNECTION_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ECONNRESET',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  '57P01',
  '57P02',
  '57P03',
  '08000',
  '08001',
  '08003',
  '08004',
  '08006',
  '53300',
]);

const SOCKET_ERROR_CODES = new Set(['ENOENT', 'EACCES']);

interface PgErrorShape {
  name?: string;
  code?: string;
  syscall?: string;
  path?: string;
  cause?: unknown;
  errors?: unknown[];
}

function isPgSocketError(err: unknown, visited = new Set<object>()): boolean {
  if (!err || typeof err !== 'object' || visited.has(err)) return false;
  visited.add(err);
  const shaped = err as PgErrorShape;
  if (
    typeof shaped.code === 'string' &&
    SOCKET_ERROR_CODES.has(shaped.code) &&
    (shaped.syscall === 'connect' ||
      (typeof shaped.path === 'string' && shaped.path.includes('.s.PGSQL.')))
  ) {
    return true;
  }
  if (Array.isArray(shaped.errors)) {
    if (shaped.errors.some((inner) => isPgSocketError(inner, visited))) return true;
  }
  if (shaped.cause) {
    return isPgSocketError(shaped.cause, visited);
  }
  return false;
}

function collectErrorCodes(err: unknown, visited = new Set<object>()): string[] {
  if (!err || typeof err !== 'object' || visited.has(err)) return [];
  visited.add(err);
  const shaped = err as PgErrorShape;
  const codes: string[] = [];
  if (typeof shaped.code === 'string' && shaped.code.length > 0) {
    codes.push(shaped.code);
  }
  if (Array.isArray(shaped.errors)) {
    for (const inner of shaped.errors) {
      codes.push(...collectErrorCodes(inner, visited));
    }
  }
  if (shaped.cause) {
    codes.push(...collectErrorCodes(shaped.cause, visited));
  }
  return codes;
}

function getPgCode(err: unknown): string | undefined {
  return collectErrorCodes(err)[0];
}

function isUnixSocketHost(host: string | undefined): boolean {
  return Boolean(host && host.trim().startsWith('/'));
}

export function classifyDbUnavailableReason(err: unknown): DbUnavailableReason | null {
  const codes = collectErrorCodes(err);
  if (codes.some((code) => DB_NOT_CONFIGURED_CODES.has(code))) {
    return 'not_configured';
  }
  if (
    err &&
    typeof err === 'object' &&
    'name' in err &&
    (err as PgErrorShape).name === 'DatabaseNotConfiguredError'
  ) {
    return 'not_configured';
  }
  if (codes.some((code) => DB_INVALID_CONFIG_CODES.has(code))) {
    return 'invalid_config';
  }
  if (
    err &&
    typeof err === 'object' &&
    'name' in err &&
    (err as PgErrorShape).name === 'DatabaseConfigError'
  ) {
    return 'invalid_config';
  }
  if (codes.some((code) => DB_AUTH_CODES.has(code))) {
    const host = process.env['SQL_HOST']?.trim();
    const hasPassword = Boolean(process.env['SQL_PASSWORD']);
    if (host && !isUnixSocketHost(host) && !hasPassword) {
      return 'missing_tcp_password';
    }
    return 'auth_failed';
  }
  if (codes.some((code) => DB_CONNECTION_CODES.has(code)) || isPgSocketError(err)) {
    return 'connection_failed';
  }
  return null;
}

export function isDbUnavailableError(err: unknown): boolean {
  return classifyDbUnavailableReason(err) !== null;
}

export function createDatabaseUnavailableError(): AppError {
  return new AppError(
    503,
    'DATABASE_UNAVAILABLE',
    'Database service is currently unavailable. Please configure or reconnect PostgreSQL to load and save workspace records.',
  );
}

let dbNotConfiguredWarned = false;

/**
 * Two-layer DB error handling: logs internal details safely and converts
 * raw PostgreSQL/driver errors into sanitized AppError instances.
 */
export function handleDbError(context: string, err: unknown): never {
  if (err instanceof AppError) {
    throw err;
  }

  const pgCode = getPgCode(err);
  const unavailableReason = classifyDbUnavailableReason(err);
  if (unavailableReason === 'not_configured') {
    if (!dbNotConfiguredWarned) {
      dbNotConfiguredWarned = true;
      logger.warn('database_not_configured', {
        context,
        pgCode,
        unavailableReason,
        configIssue: getDatabaseConfigIssue() ?? undefined,
        databaseConfigured: false,
      });
    }
  } else {
    logger.error('database_error', {
      context,
      pgCode,
      unavailableReason: unavailableReason ?? undefined,
      configIssue: getDatabaseConfigIssue() ?? undefined,
      errorName: err instanceof Error ? err.name : typeof err,
      databaseConfigured: isDatabaseConfigured(),
    });
  }

  if (pgCode === '23505') {
    throw conflict('A record with these unique values already exists.');
  }
  if (pgCode === '23503') {
    throw new AppError(400, 'INVALID_REFERENCE', 'A referenced record does not exist.');
  }
  if (pgCode === '23514') {
    throw new AppError(400, 'CONSTRAINT_VIOLATION', 'One or more values violate data integrity rules.');
  }
  if (pgCode === '22P02') {
    throw new AppError(400, 'INVALID_INPUT', 'One or more values have an invalid format.');
  }
  if (unavailableReason !== null) {
    throw createDatabaseUnavailableError();
  }

  throw internalError('A database error occurred while processing your request.', err);
}

/**
 * Executes related database operations atomically inside a PostgreSQL transaction.
 */
export async function withTransaction<T>(
  context: string,
  fn: (tx: DbTransaction) => Promise<T>,
): Promise<T> {
  try {
    return await db.transaction(async (tx) => fn(tx));
  } catch (err) {
    handleDbError(context, err);
  }
}
