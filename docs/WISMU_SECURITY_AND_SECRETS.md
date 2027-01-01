# WISMU — Security, Secrets & Role Governance (Phase 29A)

## 1. Secret Manager vs Cloud Run Environment Variables

| Variable | Classification | Storage Location | Mounted on Cloud Run? |
| --- | :---: | --- | :---: |
| `SQL_PASSWORD` (`wismu_app_runtime`) | **Confidential** | Google Secret Manager resource `wismu-staging-app-sql-password` (Cloud Run mapping: `SQL_PASSWORD=wismu-staging-app-sql-password:2`) | Yes (secret ref, version `2`) |
| `SQL_ADMIN_PASSWORD` (`wismu_migrator`) | **Confidential** | Google Secret Manager (`wismu-staging-sql-admin-password`) | **No (CLI migration only)** |
| `GEMINI_API_KEY` | **Confidential** | Google Secret Manager (`wismu-staging-gemini-api-key`) | Optional (when AI enabled) |
| `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_POOL_MAX` | Non-secret config | Cloud Run environment variables | Yes |
| `CORS_ALLOWED_ORIGINS`, `NODE_ENV`, `STORAGE_PROVIDER` | Non-secret config | Cloud Run environment variables | Yes |
| `PORT` | Platform-managed | Injected by Cloud Run (`8080`) | Yes |
| Firebase Admin Auth verification (`stalwart-outlet-gtpdm`) | No private key needed | Uses `firebaseConfig.projectId` + public JWKS verification | No JSON key file |

## 2. Least-Privilege IAM (`wismu-staging-runtime@wismu-staging-519318.iam.gserviceaccount.com`)

- `roles/cloudsql.client` on project `wismu-staging-519318` (Unix socket mount).
- `roles/secretmanager.secretAccessor` **scoped strictly to `wismu-staging-app-sql-password`** (and `wismu-staging-gemini-api-key` only when AI is enabled).
- **Never** grant `roles/editor`, `roles/owner`, project-wide `secretAccessor`, `roles/iam.serviceAccountKeyCreator`, or access to `wismu-staging-sql-admin-password`.
- **Never** download or commit service-account JSON keys.

## 3. PostgreSQL Runtime Privileges

- Runtime user `wismu_app_runtime` is SQL-native (no `cloudsqlsuperuser`, `CREATEDB`, `CREATEROLE`, `REPLICATION`, or `BYPASSRLS`; `NOINHERIT`) and receives only `CONNECT`, `USAGE` on `public`, `SELECT/INSERT/UPDATE/DELETE` on tables, and `USAGE/SELECT` on sequences (plus default privileges from `wismu_migrator`).
- Schema pushes (`drizzle-kit push`) run exclusively out-of-band with `wismu_migrator` — never automatically at server startup.

## 4. Administrative Account & Role Governance

- Roles are modeled in `src/types/roles.ts`: `platform_admin`, `institution_admin`, `teacher_trainer`, `instructional_designer`, `learner_student`.
- **No email-based elevation:** Being signed in with a particular email address never automatically grants admin rights in application code.
- **Separation of concerns:** User-editable `ProfessionalRole` values in `users.professional_role` are profile descriptors only, never authorization grants.
- **Trusted enforcement:** Every privileged action must verify backend-assigned role claims (database role column or Firebase Custom Claims) on the Express server.

## 5. Strict Secret Handling Rules

- Never place `SQL_*`, `GEMINI_API_KEY`, or private tokens in `VITE_*` variables or frontend code.
- Never commit `.env` files, PEM keys, or credential JSON files (`.dockerignore` blocks all of them).
- Server logs redact sensitive headers/keys (`server/utils/logger.ts`) and log only safe error codes/names on DB, auth, and startup failures.
- Keep staging (`wismu-staging-519318`) and production credentials completely separate.
