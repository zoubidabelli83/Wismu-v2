# WISMU — Google Secret Manager & IAM Setup (Phase 29B)

**Target project:** `wismu-staging-519318` (`europe-west1`) — **never** run these against `stalwart-outlet-gtpdm`.
**Runtime service account:** `wismu-staging-runtime@wismu-staging-519318.iam.gserviceaccount.com`
**PostgreSQL runtime role:** `wismu_app_runtime` *(distinct from the Google Cloud service account above)*

## Secret Inventory

| Secret Resource Name | Mapped Env Var / Cloud Run Mapping | Mounted on Cloud Run? | IAM Access for Runtime SA |
| --- | --- | :---: | --- |
| `wismu-staging-app-sql-password` | `SQL_PASSWORD` (Cloud Run mapping: `SQL_PASSWORD=wismu-staging-app-sql-password:2`; DB role: `wismu_app_runtime`) | **Yes** | `roles/secretmanager.secretAccessor` (secret-level only) |
| `wismu-staging-sql-admin-password` | `SQL_ADMIN_PASSWORD` | **No** (operator CLI only) | **None** |
| `wismu-staging-gemini-api-key` | `GEMINI_API_KEY` | Optional (when AI enabled) | Add secret-level `secretAccessor` only when enabling AI |

## Safe Cloud Shell Verification & Setup Commands (Zero Secret Output)

```bash
PROJECT_ID="wismu-staging-519318"
REGION="europe-west1"
RUNTIME_SA="wismu-staging-runtime@${PROJECT_ID}.iam.gserviceaccount.com"

gcloud config set project "${PROJECT_ID}"

# 1. Verify secret containers exist (metadata only — never prints values)
gcloud secrets list --project="${PROJECT_ID}" --format="table(name,createTime)"

# 2. Create missing secret containers ONLY if they do not already exist.
#    Existing secrets (wismu-staging-app-sql-password, wismu-staging-sql-admin-password) MUST NOT be recreated.
#    (Commented out — do not run blindly.)
# gcloud secrets create wismu-staging-app-sql-password --replication-policy="user-managed" --locations="${REGION}" --project="${PROJECT_ID}"
# gcloud secrets create wismu-staging-sql-admin-password --replication-policy="user-managed" --locations="${REGION}" --project="${PROJECT_ID}"

# 3. Populate secret versions from stdin without shell history, trailing newline, or terminal echo.
#    Bash-only manual examples (commented out — do not execute unless intentionally adding a new secret version).
#    Uses a subshell so VAL never enters the parent shell; skips upload on empty/EOF input;
#    uses printf '%s' (no trailing newline); always runs unset VAL even if gcloud fails.
#
#    For wismu_app_runtime -> Secret Manager resource: wismu-staging-app-sql-password
#    ( Note: Cloud Run currently pins version 2 via SQL_PASSWORD=wismu-staging-app-sql-password:2 )
# (
#   read_rc=0
#   IFS= read -rs -p "New wismu_app_runtime password: " VAL || read_rc=$?
#   printf '\n'
#   gcloud_rc=0
#   if (( read_rc == 0 )) && [[ -n "${VAL}" ]]; then
#     printf '%s' "${VAL}" | gcloud secrets versions add wismu-staging-app-sql-password --data-file=- --project="${PROJECT_ID}" || gcloud_rc=$?
#   fi
#   unset VAL
#   exit "${gcloud_rc}"
# )
#
#    For wismu_migrator -> Secret Manager resource: wismu-staging-sql-admin-password (CLI-only, never Cloud Run)
# (
#   read_rc=0
#   IFS= read -rs -p "New wismu_migrator password: " VAL || read_rc=$?
#   printf '\n'
#   gcloud_rc=0
#   if (( read_rc == 0 )) && [[ -n "${VAL}" ]]; then
#     printf '%s' "${VAL}" | gcloud secrets versions add wismu-staging-sql-admin-password --data-file=- --project="${PROJECT_ID}" || gcloud_rc=$?
#   fi
#   unset VAL
#   exit "${gcloud_rc}"
# )

# 4. Verify least-privilege IAM bindings
gcloud projects get-iam-policy "${PROJECT_ID}" \
  --flatten="bindings[].members" \
  --filter="bindings.members:serviceAccount:${RUNTIME_SA}" \
  --format="table(bindings.role)"

gcloud secrets get-iam-policy wismu-staging-app-sql-password --project="${PROJECT_ID}"
gcloud secrets get-iam-policy wismu-staging-sql-admin-password --project="${PROJECT_ID}"
```

Confirm:
- `wismu-staging-runtime@wismu-staging-519318.iam.gserviceaccount.com` has `roles/cloudsql.client` on `wismu-staging-519318`.
- `wismu-staging-runtime@wismu-staging-519318.iam.gserviceaccount.com` has `roles/secretmanager.secretAccessor` **only** on Secret Manager resource `wismu-staging-app-sql-password` (Cloud Run mapping: `SQL_PASSWORD=wismu-staging-app-sql-password:2`, for PostgreSQL runtime role `wismu_app_runtime`), and **never** has access to `wismu-staging-sql-admin-password`.
- Zero service-account JSON keys exist or are downloaded.
