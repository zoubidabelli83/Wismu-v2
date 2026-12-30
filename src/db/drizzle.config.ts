import * as dotenv from 'dotenv';
import { defineConfig } from 'drizzle-kit';

dotenv.config();

const sqlHost = process.env['SQL_HOST']?.trim();
const sqlDbName = process.env['SQL_DB_NAME']?.trim();
const user = process.env['SQL_ADMIN_USER']?.trim();
const password = process.env['SQL_ADMIN_PASSWORD'];

if (!sqlHost) throw new Error('SQL_HOST must be set in environment variables.');
if (!sqlDbName) throw new Error('SQL_DB_NAME must be set in environment variables.');
if (!user) throw new Error('SQL_ADMIN_USER must be set in environment variables.');
if (!password) throw new Error('SQL_ADMIN_PASSWORD must be set in environment variables.');

const isUnixSocket = sqlHost.startsWith('/');

let port: number | undefined;
if (!isUnixSocket) {
  const rawPort = process.env['SQL_PORT']?.trim();
  if (!rawPort) {
    port = 5432;
  } else {
    if (!/^\d+$/.test(rawPort)) {
      throw new Error('SQL_PORT must be an integer between 1 and 65535.');
    }
    const parsedPort = Number(rawPort);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      throw new Error('SQL_PORT must be an integer between 1 and 65535.');
    }
    port = parsedPort;
  }
}

function normalizeSslCa(rawCa: string | undefined): string | undefined {
  if (!rawCa || !rawCa.trim()) return undefined;
  const normalized = rawCa.trim().replace(/\\n/g, '\n');
  if (
    !normalized.includes('-----BEGIN CERTIFICATE-----') ||
    !normalized.includes('-----END CERTIFICATE-----')
  ) {
    throw new Error('SQL_SSL_CA must be a valid PEM-encoded certificate.');
  }
  return normalized;
}

let ssl: { rejectUnauthorized: true; ca?: string } | false = false;
if (!isUnixSocket) {
  const rawSsl = (process.env['SQL_SSL'] ?? '').trim().toLowerCase();
  const hasRawCa = Boolean(process.env['SQL_SSL_CA']?.trim());

  if (!rawSsl) {
    if (hasRawCa) {
      throw new Error('SQL_SSL must be enabled when SQL_SSL_CA is provided.');
    }
    ssl = false;
  } else if (rawSsl === 'disable' || rawSsl === 'false' || rawSsl === '0') {
    if (hasRawCa) {
      throw new Error('SQL_SSL_CA cannot be used when SQL_SSL is disabled.');
    }
    ssl = false;
  } else if (rawSsl === 'verify-ca') {
    const ca = normalizeSslCa(process.env['SQL_SSL_CA']);
    if (!ca) {
      throw new Error('SQL_SSL_CA is required when SQL_SSL=verify-ca.');
    }
    ssl = { rejectUnauthorized: true, ca };
  } else if (
    rawSsl === 'require' ||
    rawSsl === 'true' ||
    rawSsl === '1' ||
    rawSsl === 'verify-full'
  ) {
    const ca = normalizeSslCa(process.env['SQL_SSL_CA']);
    ssl = ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
  } else {
    throw new Error(
      'Invalid SQL_SSL value. Supported values are: require, verify-ca, verify-full, disable.',
    );
  }
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials: {
    host: sqlHost,
    ...(port !== undefined ? { port } : {}),
    user,
    password,
    database: sqlDbName,
    ssl,
  },
  verbose: true,
});
