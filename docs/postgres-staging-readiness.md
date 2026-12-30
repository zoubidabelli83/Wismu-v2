# WISMU — PostgreSQL Staging Connection Readiness (Phase 27E)

This guide documents the PostgreSQL runtime and CLI configuration options for connecting an isolated staging deployment (such as Vercel `wismu-v2-staging`) to a separate Google Cloud SQL PostgreSQL staging instance without modifying the original production database.

## Environment Variables (Placeholders Only)

| Variable | Required | Default | Description |
| --- | :---: | --- | --- |
| `SQL_HOST` | Yes | — | Unix socket path (e.g., `/cloudsql/<project>:<region>:<instance>`) or TCP hostname/IP. |
| `SQL_PORT` | No | `5432` | TCP port (`1–65535`). Ignored for Unix socket hosts. Invalid values are rejected. |
| `SQL_USER` | Yes | — | Application runtime PostgreSQL user. |
| `SQL_PASSWORD` | TCP only | — | Password for TCP/password-authenticated connections. Optional for Unix socket / IAM auth. |
| `SQL_DB_NAME` | Yes | — | Target PostgreSQL database name. |
| `SQL_SSL` | No | Unset (off) | Explicit TLS mode for TCP hosts: `require`, `verify-full`, `verify-ca`, or `disable` (`true`/`1`/`false`/`0` aliases supported). Invalid values are rejected. Ignored for Unix sockets. |
| `SQL_SSL_CA` | Required if `verify-ca` | — | Optional PEM-encoded trusted CA certificate (supports literal `\n` escapes for single-line secret stores such as Vercel). Validated for PEM delimiters; never logged. |
| `SQL_POOL_MAX` | No | `3` | Maximum pooled connections per runtime instance (`1–50`). Default `3` is sized for serverless concurrency. Invalid values are rejected. |
| `SQL_ADMIN_USER` | CLI only | — | Separate administrative/migration user required only by `src/db/drizzle.config.ts`. |
| `SQL_ADMIN_PASSWORD` | CLI only | — | Separate administrative/migration password required only by `src/db/drizzle.config.ts`. |

## TLS Verification Rules

- **Strict verification only:** When TLS is enabled (`require`, `verify-full`, `verify-ca`), certificate verification is always enforced (`rejectUnauthorized: true`). `rejectUnauthorized: false` is never used.
- **Trusted CA pinning:** `SQL_SSL=verify-ca` strictly requires a valid PEM certificate in `SQL_SSL_CA`. `require` / `verify-full` also accept `SQL_SSL_CA` when pinning a Cloud SQL Server CA certificate.
- **No silent downgrade:** Invalid `SQL_SSL` values, invalid/missing `SQL_SSL_CA`, or setting `SQL_SSL_CA` when `SQL_SSL` is unset/disabled fail closed with `DatabaseConfigError` (`DB_INVALID_CONFIG`).
- **Unix socket compatibility:** When `SQL_HOST` starts with `/`, both `port` and `ssl` are omitted so existing Cloud SQL Unix socket runtimes remain unchanged.

## Safe Staging Setup (Cloud SQL / Vercel)

1. Provision a **separate staging Cloud SQL PostgreSQL instance** (never connect staging to the production database).
2. Enable **SSL/TLS enforcement** on the staging instance and restrict authorized network access safely (do not leave production open to `0.0.0.0/0`).
3. Download the staging instance's **Server CA certificate** and store it as `SQL_SSL_CA` (single-line with `\n` escapes if pasted into Vercel Environment Variables).
4. Set staging-only variables in the **`wismu-v2-staging`** Vercel project (Preview/Staging scope only):
   - `SQL_HOST=<staging-host>`
   - `SQL_PORT=5432`
   - `SQL_USER=<staging-app-user>`
   - `SQL_PASSWORD=<staging-app-password>`
   - `SQL_DB_NAME=<staging-db-name>`
   - `SQL_SSL=verify-ca` (or `require` with `SQL_SSL_CA` pinned)
   - `SQL_SSL_CA=<staging-pem-ca-certificate>`
   - `SQL_POOL_MAX=3`
5. Because `drizzle/0000_phase9_baseline.sql` is a non-destructive marker, bootstrap a **brand-new empty staging database** using `drizzle-kit push` (with `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`, `SQL_SSL=verify-ca`, and `SQL_SSL_CA`) from a controlled local/CI shell — never inside Vercel builds or serverless cold starts.
