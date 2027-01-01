# WISMU — User Management, Synchronization & RBAC (Phase 29B)

## Identity Architecture
- **Authentication provider:** Firebase Authentication (`stalwart-outlet-gtpdm`), initialized in `src/lib/firebase.ts`.
- **Stable identifier:** Firebase `uid`, mapped uniquely to PostgreSQL `users.uid`.
- **No duplicate auth or user databases:** `users` and `user_preferences` in PostgreSQL remain the single relational profile store.

## Account Lifecycle Status

| Capability | Status | Implementation |
| --- | :---: | --- |
| Account registration (Email/Password) | IMPLEMENTED BUT NOT LIVE-TESTED | `registerWithFirebaseEmail()` + `CreateAccountPage.tsx` |
| Email verification + resend | IMPLEMENTED BUT NOT LIVE-TESTED | `sendEmailVerification()`, `VerifyEmailPage.tsx`, `SettingsPage.tsx` |
| Login / logout / Google Sign-In | IMPLEMENTED BUT NOT LIVE-TESTED | `signInWithFirebaseEmail()`, `signInWithGoogle()`, `logOut()` |
| Password reset | IMPLEMENTED BUT NOT LIVE-TESTED | `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `SettingsPage.tsx` |
| Profile creation & sync (`users`) | IMPLEMENTED AND TESTED (local unit) / NOT LIVE-TESTED | `requireAuth` → `getOrCreateUser()` upsert on `users.uid` |
| Profile editing | IMPLEMENTED BUT NOT LIVE-TESTED | `PATCH /api/v1/profile` + `SettingsPage.tsx` |
| User preferences (`user_preferences`) | IMPLEMENTED BUT NOT LIVE-TESTED | `GET/PUT /api/v1/profile/preferences` |
| Account status & last sign-in display | IMPLEMENTED AND TESTED (build) | `SettingsPage.tsx` Security & Session card (`firebaseUser.metadata.lastSignInTime`) |
| Learning history / progress | IMPLEMENTED BUT NOT LIVE-TESTED | `/api/v1/progress`, `/api/v1/projects`, `/api/v1/ai/interactions` |
| Self-service account deletion | **NOT IMPLEMENTED (backend endpoint deferred)** | Requires recent re-auth (`auth_time` check), `DELETE /api/v1/profile` cascading PostgreSQL rows, backing storage object cleanup, and Firebase user deletion |

## Role-Based Authorization Model (`src/types/roles.ts` + `server/middleware/authorization.ts`)

Five distinct authorization roles:
1. `platform_admin`
2. `institution_admin`
3. `teacher_trainer`
4. `instructional_designer`
5. `learner_student` *(default least privilege)*

**Security guarantees implemented:**
- `server/middleware/auth.ts` reads `req.user.role` **only** from a cryptographically verified Firebase ID token custom claim (`decoded['role']`) matching `isWismuRole()`.
- `server/middleware/authorization.ts` exports `requireRole(...)` and `requireAdmin`, failing closed with `403 FORBIDDEN`.
- Never trusts client request payloads, headers, query parameters, email addresses, or user-editable `users.professionalRole`.
- No admin endpoints or admin UI controls are exposed until trusted backend role provisioning is enabled.

## Minimal Future Schema Proposal (NOT Applied in Phase 29B)

To store roles directly in PostgreSQL alongside (or instead of) Firebase Custom Claims in a future authorized phase:
- Add column `role text NOT NULL DEFAULT 'learner_student'` to `users` with `CHECK (role IN ('platform_admin','institution_admin','teacher_trainer','instructional_designer','learner_student'))`.
- Optionally add `institution_id uuid NULL` and `account_status text NOT NULL DEFAULT 'active' CHECK (account_status IN ('active','suspended','pending_deletion'))`.
- Never allow `PATCH /api/v1/profile` to update `role`, `institution_id`, or `account_status`.
