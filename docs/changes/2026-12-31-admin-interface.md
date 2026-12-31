# 2026-12-31 — Admin navigation and account management
Branch `feature/auth-rbac` → `develop`

## Before and why
Always-visible creation forms pushed records below the fold. The mobile menu lacked dialog focus handling, and destructive actions used browser prompts or ran immediately.

## Change and scope
- In `src/frontend/modules/admin`, update the shell, login, overview, three managers and admin.css. Add admin-ui.tsx with local adaptations of shadcn/ui New York controls, the existing Button and Radix Dialog, Alert Dialog and Checkbox. Pin those three packages in package.json and package-lock.json.
- Put searchable directories first. Use a sheet for editing, labelled mobile rows, keyboard focus restoration and explicit confirmation before deletion or session revocation. Mirror protected account restrictions in the UI. Keep authorization on the server.
- Show the latest sign-in per account for up to five accounts only when users.read is granted. Leave public code, shared styles, auth provider, database and API untouched.

## Trade-offs
Local filtering and sorting reuse the existing full-list endpoints. Pagination and a limited server-side summary may be needed as the directory grows. The overview is not an audit history. Scoped styles keep the website independent but require review when updating upstream shadcn components.

## Verification and recovery
Docker verification uses tests/browser/admin.spec.ts with synthetic responses, covering sign-in, filtering, keyboard focus, confirmations, accessibility of the editor, role selection, mobile navigation, permission creation and access restrictions. No live accounts are changed.

To roll back, restore the previous admin screens and admin.css together, remove admin-ui.tsx and the related browser spec, and reverse just the three new dependency additions and their lockfile entries. Preserve the separate auth work and its dependencies. No database rollback is needed.

Final Docker `npm run verify` passed lint, type checking, 36 unit/integration tests and the production build. Playwright passed 60 of 63, including all five admin tests. The Australia FAQ timing check and two public hero snapshots failed. A focused rerun passed 7/7 including the five admin tests, FAQ and an earlier intermittent destination animation check. A separate build of committed ce63225 also failed both hero snapshots. Comparing the actual PNG files with cmp confirmed identical homepage output at 390 and 1440 pixels in both builds. No baseline changes. Reviewed desktop and mobile Users layouts and the user editor with synthetic records.
