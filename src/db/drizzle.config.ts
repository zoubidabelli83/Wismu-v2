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

const rawPort = process.env['SQL_PORT']?.trim();
const parsedPort = rawPort ? Number(rawPort) : undefined;
const port =
  parsedPort !== undefined && Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535
    ? parsedPort
    : undefined;

const rawSsl = (process.env['SQL_SSL'] ?? '').trim().toLowerCase();
const isUnixSocket = sqlHost.startsWith('/');
const ssl: { rejectUnauthorized: true } | false =
  !isUnixSocket &&
  (rawSsl === 'require' ||
    rawSsl === 'true' ||
    rawSsl === '1' ||
    rawSsl === 'verify-full' ||
    rawSsl === 'verify-ca')
    ? { rejectUnauthorized: true }
    : false;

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
