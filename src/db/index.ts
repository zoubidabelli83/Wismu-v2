import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const DEFAULT_SQL_PORT = 5432;
export const DEFAULT_SQL_POOL_MAX = 3;
export const MAX_SQL_POOL_MAX = 50;

const STRICT_POSITIVE_INT_PATTERN = /^\d+$/;

function createDatabaseConfigError(message: string): Error {
  const err = new Error(message) as Error & { code: string };
  err.name = 'DatabaseConfigError';
  err.code = 'DB_INVALID_CONFIG';
  return err;
}

export function getDatabaseConfigIssue(): 'MISSING_HOST' | 'MISSING_USER' | 'MISSING_DB_NAME' | null {
  if (!process.env['SQL_HOST']?.trim()) return 'MISSING_HOST';
  if (!process.env['SQL_USER']?.trim()) return 'MISSING_USER';
  if (!process.env['SQL_DB_NAME']?.trim()) return 'MISSING_DB_NAME';
  return null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseConfigIssue() === null;
}

function isUnixSocketHost(host: string | undefined): boolean {
  return Boolean(host && host.trim().startsWith('/'));
}

export function parseDatabasePort(raw: string | undefined): number {
  if (!raw || !raw.trim()) return DEFAULT_SQL_PORT;
  const trimmed = raw.trim();
  if (!STRICT_POSITIVE_INT_PATTERN.test(trimmed)) {
    throw createDatabaseConfigError('SQL_PORT must be an integer between 1 and 65535.');
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 1 || num > 65535) {
    throw createDatabaseConfigError('SQL_PORT must be an integer between 1 and 65535.');
  }
  return num;
}

export function parseDatabasePoolMax(raw: string | undefined): number {
  if (!raw || !raw.trim()) return DEFAULT_SQL_POOL_MAX;
  const trimmed = raw.trim();
  if (!STRICT_POSITIVE_INT_PATTERN.test(trimmed)) {
    throw createDatabaseConfigError(
      `SQL_POOL_MAX must be an integer between 1 and ${MAX_SQL_POOL_MAX}.`,
    );
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 1 || num > MAX_SQL_POOL_MAX) {
    throw createDatabaseConfigError(
      `SQL_POOL_MAX must be an integer between 1 and ${MAX_SQL_POOL_MAX}.`,
    );
  }
  return num;
}

export function normalizeSslCaCertificate(rawCa: string | undefined): string | undefined {
  if (!rawCa || !rawCa.trim()) return undefined;
  const normalized = rawCa.trim().replace(/\\n/g, '\n');
  if (
    !normalized.includes('-----BEGIN CERTIFICATE-----') ||
    !normalized.includes('-----END CERTIFICATE-----')
  ) {
    throw createDatabaseConfigError('SQL_SSL_CA must be a valid PEM-encoded certificate.');
  }
  return normalized;
}

export function resolveDatabaseSslConfig(
  host: string | undefined,
  rawSsl: string | undefined,
  rawCa?: string | undefined,
): { rejectUnauthorized: true; ca?: string } | false | undefined {
  if (isUnixSocketHost(host)) return undefined;

  const mode = (rawSsl ?? '').trim().toLowerCase();
  const hasRawCa = Boolean(rawCa && rawCa.trim());

  if (!mode) {
    if (hasRawCa) {
      throw createDatabaseConfigError('SQL_SSL must be enabled when SQL_SSL_CA is provided.');
    }
    return undefined;
  }

  if (mode === 'disable' || mode === 'false' || mode === '0') {
    if (hasRawCa) {
      throw createDatabaseConfigError('SQL_SSL_CA cannot be used when SQL_SSL is disabled.');
    }
    return false;
  }

  if (mode === 'verify-ca') {
    const ca = normalizeSslCaCertificate(rawCa);
    if (!ca) {
      throw createDatabaseConfigError('SQL_SSL_CA is required when SQL_SSL=verify-ca.');
    }
    return { rejectUnauthorized: true, ca };
  }

  if (mode === 'require' || mode === 'true' || mode === '1' || mode === 'verify-full') {
    const ca = normalizeSslCaCertificate(rawCa);
    return ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
  }

  throw createDatabaseConfigError(
    'Invalid SQL_SSL value. Supported values are: require, verify-ca, verify-full, disable.',
  );
}

export function getDatabasePoolConfig(): PoolConfig {
  const host = process.env['SQL_HOST']?.trim();
  const unixSocket = isUnixSocketHost(host);
  const ssl = resolveDatabaseSslConfig(
    host,
    process.env['SQL_SSL'],
    process.env['SQL_SSL_CA'],
  );

  return {
    host,
    ...(!unixSocket ? { port: parseDatabasePort(process.env['SQL_PORT']) } : {}),
    user: process.env['SQL_USER']?.trim(),
    password: process.env['SQL_PASSWORD'],
    database: process.env['SQL_DB_NAME']?.trim(),
    ...(ssl !== undefined ? { ssl } : {}),
    max: parseDatabasePoolMax(process.env['SQL_POOL_MAX']),
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
  };
}

function createDatabaseNotConfiguredError(issue: string): Error {
  const err = new Error('Database connection is not configured.') as Error & {
    code: string;
    configIssue: string;
  };
  err.name = 'DatabaseNotConfiguredError';
  err.code = 'DB_NOT_CONFIGURED';
  err.configIssue = issue;
  return err;
}

function createRejectedPool(error: Error): Pool {
  const rejectWithError = () => Promise.reject(error);
  return {
    query: rejectWithError,
    connect: rejectWithError,
    end: async () => undefined,
    on: () => undefined,
  } as unknown as Pool;
}

export function createPool(): Pool {
  const issue = getDatabaseConfigIssue();
  if (issue) {
    // Do not open a socket or silently default to localhost:5432 when unconfigured.
    return createRejectedPool(createDatabaseNotConfiguredError(issue));
  }

  if (!global._postgresPool) {
    let config: PoolConfig;
    try {
      config = getDatabasePoolConfig();
    } catch (err) {
      const safeError =
        err instanceof Error
          ? err
          : createDatabaseConfigError('Invalid database connection configuration.');
      return createRejectedPool(safeError);
    }

    global._postgresPool = new Pool(config);

    global._postgresPool.on('error', (err) => {
      console.error(
        JSON.stringify({
          level: 'error',
          event: 'pg_pool_idle_error',
          errorName: err.name,
          timestamp: new Date().toISOString(),
        }),
      );
    });
  }
  return global._postgresPool;
}

export const pool = createPool();
export const db = drizzle(pool, { schema });
