# WISMU — Environment Configuration Reference (Phase 29A)

## 1. Frontend Public Variables (Vercel / Vite Build-Time)

Typed in `src/vite-env.d.ts`. These values are bundled into browser JavaScript — **never** put secrets, DB passwords, or `GEMINI_API_KEY` in any `VITE_*` variable.

| Variable | Visibility | Current Source / Default | Required Now? | Notes |
| --- | :---: | --- | :---: | --- |
| `VITE_API_BASE_URL` | Public | Unset (`''` → same-origin `/api`) | **No** | Set on `wismu-v2-staging` Vercel project **only after** the real Cloud Run service URL is deployed. Do not invent a URL. |
| `VITE_FIREBASE_API_KEY` | Public (browser key) | Loaded from `firebase-applet-config.json` | Optional descriptor | Web SDK identifier for `stalwart-outlet-gtpdm` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Public | Loaded from `firebase-applet-config.json` (`stalwart-outlet-gtpdm.firebaseapp.com`) | Optional descriptor | Standard Firebase Auth handler domain |
| `VITE_FIREBASE_PROJECT_ID` | Public | Loaded from `firebase-applet-config.json` (`stalwart-outlet-gtpdm`) | Optional descriptor | Preserved existing Firebase project ID |
| `VITE_FIREBASE_APP_ID` | Public | Loaded from `firebase-applet-config.json` | Optional descriptor | Firebase web app ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Public | Loaded from `firebase-applet-config.json` | Optional descriptor | Firebase storage bucket identifier |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Public | Loaded from `firebase-applet-config.json` | Optional descriptor | Firebase sender ID |

## 2. Backend Non-Secret Variables (Cloud Run Environment Variables)

| Variable | Staging Value / Pattern | Notes |
| --- | --- | --- |
| `NODE_ENV` | `production` | Set in `Dockerfile` and Cloud Run |
| `PORT` | `8080` | Injected automatically by Cloud Run; validated (`1–65535`) by `server/cloudRun.ts` |
| `SQL_HOST` | `/cloudsql/wismu-staging-519318:europe-west1:wismu-staging-pg` | Unix socket; `SQL_PORT`, `SQL_SSL`, and `SQL_SSL_CA` are automatically ignored when `SQL_HOST` starts with `/` |
| `SQL_DB_NAME` | `wismu_staging` | Staging PostgreSQL database |
| `SQL_USER` | `wismu_app_runtime` | Dedicated SQL-native least-privilege runtime PostgreSQL user (separate from `wismu_migrator`) |
| `SQL_POOL_MAX` | `3` | Default `3` (valid range `1–50`) |
| `CORS_ALLOWED_ORIGINS` | `https://wismu-v2-staging.vercel.app,https://wismu-studio.ai.studio` | Exact origins, comma-separated; trailing slashes normalized automatically |
| `STORAGE_PROVIDER` | `local` (initial staging) | Switch to `gcs` only after creating a staging bucket and granting bucket-level `roles/storage.objectUser` |
| `GCS_BUCKET_NAME` / `GCS_PROJECT_ID` | Unset initially | Required only when `STORAGE_PROVIDER=gcs` |
| `GEMINI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_RETRIES`, `AI_RATE_LIMIT_PER_MINUTE`, `AI_RATE_LIMIT_PER_DAY` | Optional | Safe defaults defined in `server/services/ai/aiConfig.ts` |

## 3. Optional / Conditional Variables (Keep Unset for Cloud Run Unix Socket)

- `SQL_PORT` — TCP only (default `5432`); ignored for Unix socket hosts.
- `SQL_SSL` — TCP only (`require`, `verify-full`, `verify-ca`, or `disable`); ignored for Unix socket hosts.
- `SQL_SSL_CA` — TCP `verify-ca` only (PEM CA certificate); ignored for Unix socket hosts.
- `APP_URL` — Optional single-origin helper (used by AI Studio dev server).

## 4. Staging vs Production Isolation

- **Staging frontend:** Vercel project `wismu-v2-staging` (`https://wismu-v2-staging.vercel.app`) — never point staging to production PostgreSQL or copy production secrets.
- **Staging backend:** Cloud Run in `wismu-staging-519318` (`europe-west1`) connected strictly to `wismu-staging-pg` / `wismu_staging`.
- **Production:** Existing `wismu.vercel.app` deployment and production database remain untouched.
