# WISMU — Backend Configuration Reference (Phase 29B)

## Architecture
`Browser (React + Vite)` → `Authorization: Bearer <Firebase ID Token>` → `Express API (Cloud Run: server/cloudRun.ts -> cloudrun.js)` → `Cloud SQL Auth Proxy Unix socket` → `PostgreSQL 18.7 (wismu_staging)`

- Browser never connects directly to PostgreSQL.
- Database migrations never run automatically at server startup.
- Runtime configuration is validated fail-closed on startup by `server/config/runtimeConfig.ts` without logging any secret values.
- `SQL_ADMIN_USER` and `SQL_ADMIN_PASSWORD` are intentionally **never** read by `loadRuntimeConfig()`.

## Environment Variables Consumed by Cloud Run Backend

| Variable | Classification | Where Configured | Consumer | Status |
| --- | :---: | --- | --- | --- |
| `NODE_ENV` | Non-secret | `Dockerfile` / Cloud Run env (`production`) | `server/config/runtimeConfig.ts`, `server/cloudRun.ts` | Implemented (`Dockerfile` default) |
| `PORT` | Non-secret | Cloud Run (injected, default `8080`) | `server/config/runtimeConfig.ts`, `server/cloudRun.ts` | Implemented (`1–65535` validated) |
| `SQL_HOST` | Non-secret | Cloud Run env (`/cloudsql/wismu-staging-519318:europe-west1:wismu-staging-pg`) | `src/db/index.ts`, `server/config/runtimeConfig.ts` | Pending Cloud Run deployment |
| `SQL_DB_NAME` | Non-secret | Cloud Run env (`wismu_staging`) | `src/db/index.ts` | Pending Cloud Run deployment |
| `SQL_USER` | Non-secret | Cloud Run env (`wismu_app_runtime`) | `src/db/index.ts` | Pending Cloud Run deployment |
| `SQL_PASSWORD` | **Confidential** | Google Secret Manager resource `wismu-staging-app-sql-password` (Cloud Run mapping: `SQL_PASSWORD=wismu-staging-app-sql-password:2`) | `src/db/index.ts` | Pending Cloud Run deployment (version `2`) |
| `SQL_POOL_MAX` | Non-secret | Cloud Run env (default `3`, range `1–50`) | `src/db/index.ts`, `server/config/runtimeConfig.ts` | Implemented (default `3`) |
| `CORS_ALLOWED_ORIGINS` | Non-secret | Cloud Run env (`https://wismu-v2-staging.vercel.app,https://wismu-studio.ai.studio`) | `server/middleware/security.ts`, `server/config/runtimeConfig.ts` | Pending Cloud Run deployment |
| `STORAGE_PROVIDER` | Non-secret | Cloud Run env (`local` initially; `gcs` later) | `server/services/gcsStorageService.ts`, `server/config/runtimeConfig.ts` | Implemented (defaults to `local`) |
| `GCS_BUCKET_NAME` | Non-secret | Cloud Run env (deferred until GCS enabled) | `server/services/gcsStorageService.ts` | Deferred |
| `GCS_PROJECT_ID` | Non-secret | Cloud Run env (deferred; `wismu-staging-519318`) | `server/services/gcsStorageService.ts` | Deferred |
| `GEMINI_API_KEY` | **Confidential** | Google Secret Manager (`wismu-staging-gemini-api-key`, optional) | `server/services/ai/aiConfig.ts`, `GeminiClient.ts` | Optional / deferred |
| `GEMINI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_RETRIES`, `AI_RATE_LIMIT_PER_MINUTE`, `AI_RATE_LIMIT_PER_DAY` | Non-secret | Cloud Run env (optional; safe defaults in `aiConfig.ts`) | `server/services/ai/aiConfig.ts` | Implemented (defaults active) |

## Error Handling Safeguards
- Invalid runtime settings throw `RuntimeConfigError` (`RUNTIME_INVALID_CONFIG`) and log only `errorName`.
- Missing/invalid DB configuration returns sanitized `503 DATABASE_UNAVAILABLE` (`not_configured` / `invalid_config`).
- Cloud SQL Unix socket `ENOENT`/`EACCES` connect errors return sanitized `503 DATABASE_UNAVAILABLE` (`connection_failed`).
- Raw SQL statements, passwords, tokens, and internal connection strings are never returned to clients or logged.
