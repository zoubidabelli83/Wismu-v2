# WISMU — Google Account, Firebase & Google Cloud Integration Guide (Phase 29A)

This document maps WISMU's existing frontend, authentication, backend API, and staging Google Cloud architecture without creating replacement projects or duplicating user databases.

## 1. Existing Infrastructure (Preserved)

| Component | Identifier / Origin | Status in AI Studio Workspace |
| --- | --- | --- |
| Intended administrative Google account | Reported in workspace metadata (`zoubida.belli.zb@gmail.com`) | **No live CLI session** (`firebase login:list` shows no authorized accounts; `gcloud` is unavailable) |
| Firebase project | `stalwart-outlet-gtpdm` | Configured in `firebase-applet-config.json` (read-only verified; no Console access here) |
| Firestore database | `ai-studio-wismulearningeco-0c3eafb7-80cc-42a1-93ea-4db2dcd50318` | Configured in `firebase-applet-config.json` (never used as a duplicate relational DB) |
| Google Cloud staging project | `wismu-staging-519318` (`europe-west1`) | External; not accessible from this container |
| Cloud SQL staging instance | `wismu-staging-pg` (`wismu-staging-519318:europe-west1:wismu-staging-pg`) | External; PostgreSQL 18.7 |
| Staging database & runtime role | `wismu_staging` / `wismu_app_runtime` | External; schema owned by `wismu_migrator`, runtime DML-only via `wismu_app_runtime` |
| Staging frontend | `https://wismu-v2-staging.vercel.app` | External Vercel project |
| AI Studio application URL | `https://wismu-studio.ai.studio` | External alias |
| Staging Cloud Run backend | **Not yet deployed** | Do not invent a service URL |

## 2. Account & Project Access Audit

- Being signed in to Google AI Studio does **not** automatically grant CLI or IAM access to `stalwart-outlet-gtpdm` or `wismu-staging-519318`.
- Inside this container, `gcloud` is unavailable and `firebase` CLI has no authenticated account.
- All Firebase Console and GCP administrative actions (Authorized domains, Secret Manager values, IAM bindings, Cloud SQL initialization, Cloud Run deployment) must be verified and executed by the owner in Google Cloud Shell / Firebase Console.

## 3. Firebase Authentication (`stalwart-outlet-gtpdm`)

Implemented in `src/lib/firebase.ts`, `src/context/AuthContext.tsx`, `src/pages/auth/*`, and `src/utils/authValidation.ts`:

- **Initialization:** `initializeApp(firebaseConfig)` reading `firebase-applet-config.json` (`projectId: "stalwart-outlet-gtpdm"`).
- **Email/Password Auth:** `signInWithFirebaseEmail`, `registerWithFirebaseEmail` (with `sendEmailVerification`).
- **Google Sign-In:** `signInWithGoogle` using `signInWithPopup` + `GoogleAuthProvider` (`prompt: 'select_account'`).
- **Session Persistence:** `browserLocalPersistence` (managed by Firebase SDK; raw tokens never persisted in custom `localStorage`).
- **Password Reset:** `requestFirebasePasswordReset` and `confirmFirebasePasswordReset`.
- **Auth State & Profile Sync:** `onAuthStateChanged` triggers deduplicated `authApi.me()` synchronization with PostgreSQL (`users` + `user_preferences`).
- **Token Retrieval:** Fresh ID tokens fetched via `user.getIdToken()`, with a one-time forced refresh retry (`getIdToken(true)`) on `401 UNAUTHORIZED` in `src/services/api/client.ts`.

### Authorized Domains Checklist (Firebase Console Verification Required)

Confirm in **Firebase Console → `stalwart-outlet-gtpdm` → Authentication → Settings → Authorized domains** before signing in from each environment:

- `wismu-v2-staging.vercel.app` — **Not verified by this workspace** (requires manual Console check)
- `wismu-studio.ai.studio` — **Not verified by this workspace** (requires manual Console check)
- AI Studio Preview host (`ais-dev-...europe-west2.run.app` / `ais-pre-...europe-west2.run.app`) — **Not verified by this workspace** (confirm exact `location.hostname` in browser DevTools)

Do not add wildcard domains or modify existing production authorized domains.

## 4. Backend API Integration (Browser → Express → PostgreSQL)

The browser **never** connects directly to PostgreSQL. All data access goes through `src/services/api/client.ts` and `src/services/api/wismuApi.ts` with `Authorization: Bearer <Firebase ID Token>`:

| Workspace Domain | Frontend API Module | Backend Mount (`/api/v1/...`) |
| --- | --- | --- |
| User profiles & preferences | `authApi` | `/auth/me`, `/profile`, `/profile/preferences` |
| Learning projects | `projectsApi` | `/projects` |
| Course architecture & sessions | `designApi`, `designEngineApi` | `/projects/:id/...`, `/design-engine` |
| Learning objectives & methodologies | `designApi`, `methodologyApi` | `/projects/:id/...`, `/design-engine` |
| Learning content | `designApi`, `designEngineApi` | `/projects/:id/...`, `/design-engine` |
| Activities & assessments | `designApi`, `designEngineApi` | `/projects/:id/...`, `/design-engine` |
| Resources, Studio & files | `resourcesApi`, `resourceStudioApi`, `filesApi` | `/projects/:id/...`, `/resource-studio`, `/files` |
| Document exports (PDF/DOCX) | `documentsApi` (`apiDownload`) | `/exports` |
| Progress tracking & Presence | `presenceApi`, `projectsApi` | `/presence`, `/progress` |
| Quality reviews & reports | `qualityApi`, `qaApi` | `/projects/:id/...`, `/qa` |
| Improvement records & versions | `improvementsApi`, `versionsApi` | `/projects/:id/...` |
| AI proposals & interaction history | `aiApi` | `/ai`, `/ai/interactions` |

## 5. Administrative Role Model

Authorization roles are defined separately from user-editable `ProfessionalRole` labels in `src/types/roles.ts`:

- `platform_admin`
- `institution_admin`
- `teacher_trainer`
- `instructional_designer`
- `learner_student` *(default least-privilege role)*

Administrator privileges are **never** inferred from email addresses or self-editable profile fields. They must be assigned and verified exclusively by the trusted backend before any privileged action is allowed.
