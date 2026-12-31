# 2026-12-31 — Above-the-fold page banner loading
Branch `feature/auth-rbac` → `develop`

## Before and why
The shared page banner used the deprecated priority prop. A reported LCP warning mentioned day.webp. The original warning did not reproduce in the local browser check.

## Change and scope
In src/frontend/shared/components/common/page-banner.tsx, explicitly request immediate loading and high fetch priority. Preserve CMS image handling. Add rendered attribute checks in tests/browser/destination-menu.spec.ts.

## Trade-offs
All shared page banners request priority. The two below-fold homepage copies retain lazy loading. No performance improvement was measured.

## Verification and recovery
Docker npm run verify passed lint, types, 49 Vitest tests and build. Playwright passed 45 of 67. Failures covered public contact, navigation, layout, motion, snapshots and university exploration. The built HTML included customized CMS navigation, and some tests matched extra elements. No baselines changed. The focused Destinations test passed again. Chromium confirmed eager/high on the built banner and lazy on both homepage copies. The prior dev server stopped responding. Use npm run dev in the Dev Container for manual startup.

To revert, restore the prior priority prop and remove the two new assertions without undoing existing CMS edits.
