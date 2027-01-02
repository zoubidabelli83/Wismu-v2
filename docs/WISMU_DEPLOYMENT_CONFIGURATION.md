# WISMU — Staging Deployment Configuration Reference (Phase 29B)

> **Status:** Reference runbook only — **do not deploy** until explicit authorization is granted for deployment.

## 1. Staging Cloud Run Service Specification (`wismu-staging-519318`)
- **Region:** `europe-west1`
- **Service account:** `wismu-staging-runtime@wismu-staging-519318.iam.gserviceaccount.com`
- **Cloud SQL attachment:** `wismu-staging-519318:europe-west1:wismu-staging-pg`
- **Container entrypoint:** `Dockerfile` → `CMD ["node", "cloudrun.js"]` (non-root `USER node`, port `8080`, Noto/DejaVu Arabic+Latin fonts, writable `/app/storage`)
- **Liveness probe:** `GET /api/health` (DB-free, returns `200 {"status":"ok","service":"wismu-api"}`)

### Non-Secret Cloud Run Environment Variables
```text
NODE_ENV=production
SQL_HOST=/cloudsql/wismu-staging-519318:europe-west1:wismu-staging-pg
SQL_DB_NAME=wismu_staging
SQL_USER=wismu_app_runtime
SQL_POOL_MAX=3
CORS_ALLOWED_ORIGINS=https://wismu-v2-staging.vercel.app,https://wismu-studio.ai.studio
STORAGE_PROVIDER=local
```

### Secret Manager References
```text
Secret Manager resource: wismu-staging-app-sql-password -> Cloud Run mapping: SQL_PASSWORD=wismu-staging-app-sql-password:2
GEMINI_API_KEY -> wismu-staging-gemini-api-key:latest  (optional; omit for limited-mode staging)
```
**Do NOT mount** `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`, `SQL_SSL`, or `SQL_SSL_CA`. Migration/admin credentials (`wismu_migrator` / `wismu-staging-sql-admin-password`) are operator CLI-only and must never be configured as Cloud Run runtime variables.

## 2. Cloud Shell Reference Build & Deploy Commands (Deferred Until Authorized)
```bash
PROJECT_ID="wismu-staging-519318"
REGION="europe-west1"
SERVICE="wismu-api-staging"
CONN_NAME="${PROJECT_ID}:${REGION}:wismu-staging-pg"
RUNTIME_SA="wismu-staging-runtime@${PROJECT_ID}.iam.gserviceaccount.com"

# Deploy from staging repo checkout (zoubidabelli83/wismu-v2)
gcloud run deploy "${SERVICE}" \
  --source=. \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --service-account="${RUNTIME_SA}" \
  --add-cloudsql-instances="${CONN_NAME}" \
  --min-instances=0 \
  --max-instances=3 \
  --cpu=1 \
  --memory=512Mi \
  --timeout=60 \
  --concurrency=80 \
  --allow-unauthenticated \
  --set-env-vars="^@^NODE_ENV=production@SQL_HOST=/cloudsql/${CONN_NAME}@SQL_DB_NAME=wismu_staging@SQL_USER=wismu_app_runtime@SQL_POOL_MAX=3@CORS_ALLOWED_ORIGINS=https://wismu-v2-staging.vercel.app,https://wismu-studio.ai.studio@STORAGE_PROVIDER=local" \
  --set-secrets="SQL_PASSWORD=wismu-staging-app-sql-password:2"
```
*(After deployment, note the exact returned `https://...run.app` service URL — do not invent one.)*

## 3. Vercel Staging Frontend (`wismu-v2-staging`)
- Set `VITE_API_BASE_URL` **only after** Cloud Run returns a real URL.
- Trigger a staging redeploy on `wismu-v2-staging`.
- Never attach `wismu.vercel.app` or copy production secrets.

## 4. Firebase Console (`wismu-5527a`)
Verify under **Authentication → Settings → Authorized domains**:
- `wismu-v2-staging.vercel.app`
- `wismu-studio.ai.studio`
- Exact AI Studio Preview hostname (only if testing in Preview)

*(Revocation check note: Basic JWT signature/issuer/audience/expiry verification against `wismu-5527a` works without extra cross-project IAM via the built-in 5-minute JWKS fallback (`verifyIdToken(token, false)`). For live disabled-user/revocation checks (`verifyIdToken(token, true)`), enable `identitytoolkit.googleapis.com` on `wismu-5527a` and confirm read-only lookup IAM — e.g., `roles/firebaseauth.viewer` — for the staging Cloud Run runtime SA in GCP IAM.)*
