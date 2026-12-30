import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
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

export function parseDatabasePort(raw: string | undefined): number | undefined {
  if (!raw || !raw.trim()) return undefined;
  const num = Number(raw.trim());
  if (!Number.isInteger(num) || num < 1 || num > 65535) return undefined;
  return num;
}

export function parseDatabasePoolMax(raw: string | undefined): number {
  if (!raw || !raw.trim()) return 10;
  const num = Number(raw.trim());
  if (!Number.isInteger(num) || num < 1 || num > 50) return 10;
  return num;
}

export function resolveDatabaseSslConfig(
  host: string | undefined,
  rawSsl: string | undefined,
): { rejectUnauthorized: true } | false | undefined {
  if (isUnixSocketHost(host)) return undefined;
  const mode = (rawSsl ?? '').trim().toLowerCase();
  if (
    mode === 'require' ||
    mode === 'true' ||
    mode === '1' ||
    mode === 'verify-full' ||
    mode === 'verify-ca'
  ) {
    return { rejectUnauthorized: true };
  }
  if (mode === 'disable' || mode === 'false' || mode === '0') {
    return false;
  }
  return undefined;
}

export function getDatabasePoolConfig(): PoolConfig {
  const host = process.env['SQL_HOST']?.trim();
  const port = parseDatabasePort(process.env['SQL_PORT']);
  const ssl = resolveDatabaseSslConfig(host, process.env['SQL_SSL']);

  return {
    host,
    ...(port !== undefined ? { port } : {}),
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

function createUnconfiguredPool(issue: string): Pool {
  const rejectNotConfigured = () => Promise.reject(createDatabaseNotConfiguredError(issue));
  return {
    query: rejectNotConfigured,
    connect: rejectNotConfigured,
    end: async () => undefined,
    on: () => undefined,
  } as unknown as Pool;
}

export function createPool(): Pool {
  const issue = getDatabaseConfigIssue();
  if (issue) {
    // Do not open a socket or silently default to localhost:5432 when unconfigured.
    return createUnconfiguredPool(issue);
  }

  if (!global._postgresPool) {
    global._postgresPool = new Pool(getDatabasePoolConfig());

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
