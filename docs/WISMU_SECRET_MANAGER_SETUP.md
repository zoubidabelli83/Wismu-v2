# WISMU — Google Secret Manager & IAM Setup (Phase 29B)

**Target project:** `wismu-staging-519318` (`europe-west1`) — **never** run these against `stalwart-outlet-gtpdm`.
**Runtime service account:** `wismu-staging-runtime@wismu-staging-519318.iam.gserviceaccount.com`

## Secret Inventory

| Secret Name | Mapped Env Var | Mounted on Cloud Run? | IAM Access for Runtime SA |
| --- | --- | :---: | --- |
| `wismu-staging-sql-password` | `SQL_PASSWORD` | **Yes** | `roles/secretmanager.secretAccessor` (secret-level only) |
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

# 2. Create missing secret containers (if not already created in Phase 28D)
# gcloud secrets create wismu-staging-sql-password --replication-policy="user-managed" --locations="${REGION}" --project="${PROJECT_ID}"
# gcloud secrets create wismu-staging-sql-admin-password --replication-policy="user-managed" --locations="${REGION}" --project="${PROJECT_ID}"

# 3. Populate secret versions from stdin without shell history or terminal echo
# read -rs VAL && printf '%s' "${VAL}" | gcloud secrets versions add wismu-staging-sql-password --data-file=- --project="${PROJECT_ID}" && unset VAL
# read -rs VAL && printf '%s' "${VAL}" | gcloud secrets versions add wismu-staging-sql-admin-password --data-file=- --project="${PROJECT_ID}" && unset VAL

# 4. Verify least-privilege IAM bindings
gcloud projects get-iam-policy "${PROJECT_ID}" \
  --flatten="bindings[].members" \
  --filter="bindings.members:serviceAccount:${RUNTIME_SA}" \
  --format="table(bindings.role)"

gcloud secrets get-iam-policy wismu-staging-sql-password --project="${PROJECT_ID}"
gcloud secrets get-iam-policy wismu-staging-sql-admin-password --project="${PROJECT_ID}"
```

Confirm:
- `wismu-staging-runtime` has `roles/cloudsql.client` on `wismu-staging-519318`.
- `wismu-staging-runtime` has `roles/secretmanager.secretAccessor` **only** on `wismu-staging-sql-password` (and **never** on `wismu-staging-sql-admin-password`).
- Zero service-account JSON keys exist or are downloaded.
