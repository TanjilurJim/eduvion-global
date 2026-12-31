# 2026-12-31 — Admin accounts, themes and Mimic

Branch `feature/auth-rbac` → `develop`

## Before and why

The sidebar held the identity and sign-out button below fixed navigation. Only user managers could change passwords. Account records had no creator, and Super Admin could not inspect another user's effective view.

## Change and scope

- In `src/frontend/modules/admin/`, add `account-menu.tsx` with AccountMenu and ThemeToggle. Update `admin-shell.tsx`, `admin-overview.tsx`, `login-page.tsx`, `admin-ui.tsx`, `admin.css`, `users-manager.tsx` and `auth-context.tsx`. The top-right menu contains profile, password and sign-out actions. Access control expands by default and collapses on desktop and mobile. Both themes include dialogs. The selected browser preference overrides the system default.
- In `src/modules/users/`, change `authorization.ts`, `repository.ts`, `schema.ts`, `service.ts` and `validators.ts`. The new updateOwnAccount helper checks the current password before saving personal details or replacing a password. Password changes revoke all user sessions. The Users directory searches the recorded creator name. The API records the actual administrator's ID and name during Mimic.
- In `src/modules/auth/`, change `schema.ts` and `service.ts`. The lockSessionOwner helper serializes session issuance with credential changes. The resolveSessionActor helper checks the original owner and target on access and refresh. Keep the administrator as session owner, rotate credentials when switching, and load only the target's permissions. No target login or last sign-in update occurs. The client avoids retrying a failed request after an identity switch.
- Update `src/app/api/auth/me/route.ts` with PATCH. Add `src/app/api/auth/mimic/route.ts` with POST to start and DELETE to stop. The switchAccount helper requires a matching bearer token and refresh cookie. An active Super Admin can mimic another active account without a Super Admin role. Nested switches and self-service credential edits during Mimic are denied. The return action works even when the target has no admin access.
- Drizzle adds four nullable columns through `drizzle/0001_admin_accounts.sql`, `drizzle/meta/0001_snapshot.json` and `drizzle/meta/_journal.json`. Apply with `npm run db:migrate` in the Dev Container before serving updated code. No reseed is needed for an existing setup.

## Trade-offs

Creator IDs and names are historical snapshots. Renaming or deleting the creator does not change earlier attribution. Unrecorded creators remain unknown. The target ID on a session deliberately survives deletion so that a missing user cannot turn the session into ordinary administrator access. The session rows capture mimic identities while retained. They do not constitute a complete activity log. Mimic uses real permissions and authorized writes persist. If either account loses eligibility, sign in again.

## Verification and recovery

Updated `tests/browser/admin.spec.ts` and `tests/integration/auth-routes.test.ts`. Generated and reviewed the additive migration, migrated a disposable PostgreSQL database, and applied it to local development. No hosted changes. Tested synthetic sign-in, server-set attribution, invalid targets, limited permissions, refresh and return, verified profile changes, password replacement and session revocation. Checked the Users page from 320 to 1440 pixels.

The final Docker `npm run verify` ran in an isolated copy with the same source and Playwright on loopback port 3198. Lint, type checking, 39 Vitest tests and the production build passed. Playwright passed 64 of 66, including all eight admin checks. Both public hero screenshots at 390 and 1440 pixels still differ from their baselines as previously reported in the admin interface note. Intermittent public animation, FAQ and scrolling failures from an earlier run passed on the final run. No baseline changes.

The database checks also covered creation as a delegated manager and via Mimic, creator renaming, and protection against mimicking other Super Admin accounts. A mobile browser completed a real sign-out, sign-in, profile save, password change and return from Mimic using synthetic accounts. The disposable database was removed. The final role badge and page width checks passed at 320, 390, 781, 881, 1100 and 1351 pixels. The local `/api/health` endpoint returned HTTP 200.

Before rolling back the application, revoke active mimic sessions and their refresh tokens. Earlier code cannot distinguish them from ordinary administrator sessions. Keep the nullable columns and migration history for compatible rollback. Removing columns requires a separate reviewed migration and loses attribution.
