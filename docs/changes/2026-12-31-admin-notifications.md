# 2026-12-31 — Admin action notifications

Branch `feature/auth-rbac` → `develop`

## Before and why

Success messages occupied space in the directory and disappeared during navigation. Profile updates had a separate dismissal control.

## Change and scope

- Pin Sonner 2.0.8 in `package.json` and `package-lock.json`.
- In `src/frontend/modules/admin/auth-context.tsx`, mount one Toaster across admin routes. The new directoryMessage helper derives user, role and permission feedback from the endpoint and method after a successful response. Session revocation, sign-in, sign-out, account changes and Mimic use specific messages. A failed sign-out keeps the current account visible for retry.
- Update `admin.css`, `admin-ui.tsx`, `account-menu.tsx`, `login-page.tsx`, `users-manager.tsx`, `roles-manager.tsx` and `permissions-manager.tsx` in the same directory. Remove redundant success states and keep validation feedback in forms. Update `tests/browser/admin.spec.ts`.

## Trade-offs

Toasts appear in the upper right below the header for three seconds and support manual dismissal. Reads, automatic refresh, navigation, and local controls stay quiet. New standard directory writes get automatic feedback. Custom actions may need a specific message.

## Verification and recovery

Docker lint, TypeScript, 39 Vitest tests, production build and all nine admin browser tests passed. Browser coverage includes placement, automatic dismissal, silent reads, failed writes and draft preservation.

The complete Playwright run passed 65 of 67. The existing public hero snapshots at 390 and 1440 pixels still differ. No baselines were changed.

To roll back, restore the previous admin feedback components and browser assertions together, then remove only the Sonner dependency and matching lockfile entries. No database change.
