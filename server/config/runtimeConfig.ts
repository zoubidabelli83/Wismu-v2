import {
  DEFAULT_SQL_POOL_MAX,
  DEFAULT_SQL_PORT,
  getDatabaseConfigIssue,
  parseDatabasePoolMax,
  parseDatabasePort,
  resolveDatabaseSslConfig,
} from '../../src/db/index.ts';

export const STAGING_CLOUD_SQL_CONNECTION_NAME =
  'wismu-staging-519318:europe-west1:wismu-staging-pg';
export const STAGING_CLOUD_SQL_SOCKET_PATH = `/cloudsql/${STAGING_CLOUD_SQL_CONNECTION_NAME}`;
export const DEFAULT_CLOUD_RUN_PORT = 8080;

export type RuntimeNodeEnv = 'production' | 'development';
export type RuntimeStorageProvider = 'local' | 'gcs';

export interface RuntimeConfig {
  nodeEnv: RuntimeNodeEnv;
  port: number;
  sql: {
    configured: boolean;
    configIssue: 'MISSING_HOST' | 'MISSING_USER' | 'MISSING_DB_NAME' | null;
    hostType: 'unix-socket' | 'tcp' | 'unset';
    port: number | null;
    poolMax: number;
    sslEnabled: boolean;
    hasPassword: boolean;
  };
  corsAllowedOrigins: string[];
  storage: {
    provider: RuntimeStorageProvider;
    hasBucketName: boolean;
    hasProjectId: boolean;
  };
  ai: {
    hasGeminiApiKey: boolean;
  };
}

function createRuntimeConfigError(message: string): Error {
  const err = new Error(message) as Error & { code: string };
  err.name = 'RuntimeConfigError';
  err.code = 'RUNTIME_INVALID_CONFIG';
  return err;
}

export function resolveRuntimePort(rawPort = process.env['PORT']): number {
  const raw = rawPort?.trim();
  if (!raw) return DEFAULT_CLOUD_RUN_PORT;
  if (!/^\d+$/.test(raw)) {
    throw createRuntimeConfigError('PORT must be an integer between 1 and 65535.');
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw createRuntimeConfigError('PORT must be an integer between 1 and 65535.');
  }
  return parsed;
}

export function parseCorsAllowedOrigins(rawOrigins = process.env['CORS_ALLOWED_ORIGINS']): string[] {
  if (!rawOrigins || !rawOrigins.trim()) return [];
  const valid: string[] = [];
  for (const entry of rawOrigins.split(',')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw createRuntimeConfigError('CORS_ALLOWED_ORIGINS contains an invalid URL.');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw createRuntimeConfigError('CORS_ALLOWED_ORIGINS must use http or https origins.');
    }
    if (!valid.includes(parsed.origin)) {
      valid.push(parsed.origin);
    }
  }
  return valid;
}

export function resolveRuntimeStorageProvider(
  rawProvider = process.env['STORAGE_PROVIDER'],
): RuntimeStorageProvider {
  const normalized = (rawProvider ?? '').trim().toLowerCase();
  if (!normalized || normalized === 'local') return 'local';
  if (normalized === 'gcs') return 'gcs';
  throw createRuntimeConfigError('STORAGE_PROVIDER must be either "local" or "gcs".');
}

/**
 * Validates all Cloud Run / Express runtime environment variables without
 * returning or logging any secret values.
 *
 * Intentionally never reads SQL_ADMIN_USER or SQL_ADMIN_PASSWORD (CLI-only).
 */
export function loadRuntimeConfig(): RuntimeConfig {
  const nodeEnv: RuntimeNodeEnv =
    process.env['NODE_ENV'] === 'production' ? 'production' : 'development';
  const port = resolveRuntimePort(process.env['PORT']);

  const sqlHost = process.env['SQL_HOST']?.trim() || '';
  const configIssue = getDatabaseConfigIssue();
  const isUnixSocket = sqlHost.startsWith('/');
  const hostType: RuntimeConfig['sql']['hostType'] = !sqlHost
    ? 'unset'
    : isUnixSocket
      ? 'unix-socket'
      : 'tcp';

  // Validate SQL pool/port/TLS fail-closed without logging any secret/CA content.
  const poolMax = process.env['SQL_POOL_MAX']?.trim()
    ? parseDatabasePoolMax(process.env['SQL_POOL_MAX'])
    : DEFAULT_SQL_POOL_MAX;
  const tcpPort = isUnixSocket
    ? null
    : sqlHost
      ? parseDatabasePort(process.env['SQL_PORT'])
      : process.env['SQL_PORT']?.trim()
        ? parseDatabasePort(process.env['SQL_PORT'])
        : DEFAULT_SQL_PORT;
  const ssl = sqlHost
    ? resolveDatabaseSslConfig(sqlHost, process.env['SQL_SSL'], process.env['SQL_SSL_CA'])
    : undefined;

  const corsAllowedOrigins = parseCorsAllowedOrigins(process.env['CORS_ALLOWED_ORIGINS']);
  const storageProvider = resolveRuntimeStorageProvider(process.env['STORAGE_PROVIDER']);

  return {
    nodeEnv,
    port,
    sql: {
      configured: configIssue === null,
      configIssue,
      hostType,
      port: tcpPort,
      poolMax,
      sslEnabled: Boolean(ssl && typeof ssl === 'object' && ssl.rejectUnauthorized === true),
      hasPassword: Boolean(process.env['SQL_PASSWORD']),
    },
    corsAllowedOrigins,
    storage: {
      provider: storageProvider,
      hasBucketName: Boolean(process.env['GCS_BUCKET_NAME']?.trim()),
      hasProjectId: Boolean(process.env['GCS_PROJECT_ID']?.trim()),
    },
    ai: {
      hasGeminiApiKey: Boolean(process.env['GEMINI_API_KEY']?.trim()),
    },
  };
}
