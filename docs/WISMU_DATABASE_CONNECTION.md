# WISMU — Database Connection & Integrity Guide (Phase 29B)

## Target Staging Database (Preserved)
- **GCP Project:** `wismu-staging-519318`
- **Region:** `europe-west1`
- **Instance:** `wismu-staging-pg` (PostgreSQL 18.7)
- **Connection name:** `wismu-staging-519318:europe-west1:wismu-staging-pg`
- **Cloud Run Unix socket path:** `/cloudsql/wismu-staging-519318:europe-west1:wismu-staging-pg`
- **Database:** `wismu_staging`
- **Runtime user:** `wismu_app_runtime` (SQL-native, DML only — no `cloudsqlsuperuser`, DDL, ownership, superuser, `CREATEDB`, `CREATEROLE`, `REPLICATION`, or `BYPASSRLS`; `NOINHERIT`)
- **Migration user:** `wismu_migrator` (operator CLI only — never mounted on Cloud Run)

## Runtime vs Migration Separation

| Variable | Runtime (Cloud Run) | Migration (Operator CLI) | Classification |
| --- | :---: | :---: | :---: |
| `SQL_HOST` | `/cloudsql/wismu-staging-519318:europe-west1:wismu-staging-pg` | `127.0.0.1` (via `cloud-sql-proxy`) | Non-secret |
| `SQL_PORT` | Ignored for Unix socket | `5432` | Non-secret |
| `SQL_DB_NAME` | `wismu_staging` | `wismu_staging` | Non-secret |
| `SQL_USER` | `wismu_app_runtime` | — | Non-secret |
| `SQL_PASSWORD` | Secret Manager resource `wismu-staging-app-sql-password` (Cloud Run mapping: `SQL_PASSWORD=wismu-staging-app-sql-password:2`) | — | **Confidential** |
| `SQL_ADMIN_USER` | Never set | `wismu_migrator` | Non-secret (CLI only) |
| `SQL_ADMIN_PASSWORD` | Never set | Secret Manager `wismu-staging-sql-admin-password` | **Confidential** (CLI only) |
| `SQL_POOL_MAX` | `3` (range `1–50`) | N/A | Non-secret |
| `SQL_SSL` / `SQL_SSL_CA` | Ignored for Unix socket | `disable` on loopback proxy only; `verify-ca` + CA PEM for direct TCP | Non-secret / cert |

## Schema Integrity & Isolation (25 Tables, Unchanged)
- **Ownership enforcement:** Every project-scoped service calls `assertProjectOwner(projectId, ownerId)` (`server/services/projectService.ts`), returning `404` (not `403`) to prevent cross-user ID enumeration.
- **Preferences isolation:** `user_preferences` has unique index on `user_id` and is queried exclusively via authenticated `req.appUser.id`.
- **Parameterized queries:** All queries use Drizzle ORM bound parameters — zero raw SQL string interpolation detected across `server/` and `src/db/`.
- **Foreign keys & constraints:** `50` foreign keys, `15` `serial` sequences, `check` constraints, and `ON DELETE CASCADE` rules in `src/db/schema.ts`.
- **No startup migrations:** Neither `server/cloudRun.ts` nor `server/index.ts` executes DDL or migrations on startup.
- **Note:** `drizzle/0000_phase9_baseline.sql` is a `SELECT 1;` marker only. Use `npx drizzle-kit push --config=src/db/drizzle.config.ts` interactively (never `--force`) against an empty staging DB.
