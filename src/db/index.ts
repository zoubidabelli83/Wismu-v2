import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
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
    global._postgresPool = new Pool({
      host: process.env['SQL_HOST'],
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: 10,
      connectionTimeoutMillis: 15000,
    });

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
