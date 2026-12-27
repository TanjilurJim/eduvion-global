# 2026-12-27 — Shared website components and shadcn/ui
Branch `refactor/shared-components` → `develop`

## Before and why
The three public routes repeated CTA markup and the secondary-page banner. Styles lived in a single 2,561-line file. Jim requested shared components while retaining the current artwork, motion and layout. Tailwind and GSAP were present. DaisyUI was absent.

## Change and scope
Move routes into `src/app/(website)` with a shared footer template. Keep the navbar inside the home hero for its existing placement and animation scope. Keep route metadata and page exports under `src/app/(website)`. Move Home, Services and About page implementations, content and components into `src/frontend/modules` to separate presentation from backend code. Remove the empty legacy `src/app/about` and `src/app/services` directories. Use `src/frontend/shared` for the swipe hook, site navigation, footer, page banner, CSS tokens and primitives. Keep GSAP and Lenis behavior unchanged. No changes to URLs, database, APIs or deployment.

Configure shadcn aliases in `components.json`. Adapt the [New York Button](https://ui.shadcn.com/docs/components/radix/button) with CVA, clsx and Radix Slot, preserving native link and button semantics and the existing selectors. Share the wave CSS and keep the ordered CSS imports in `src/frontend/globals.css`. Document ownership and usage in README, architecture and AGENTS.

## Trade-offs
Only Button is adopted. Local source gives control over styling but requires upstream review. CSS remains global for the existing cascade and animation targets. Future Tailwind variants may need utility conflict resolution. The first production builds showed roughly 1–2.3 KB extra gzip JS per page and nearly unchanged CSS, calculated from unique JS and CSS files referenced in static HTML. These are asset estimates, not transfer or runtime timings.

## Verification and recovery
- Reproduced the two outdated hero baselines and navigation timeout on unmodified develop at 638b13a in an isolated Dev Container directory. Debug output showed the test selected the old Services link before Home appeared. Assert the home URL and visible hero before navigating again.
- Jim approved both baseline updates conditional on exact equality with develop. Compared PNG bytes for both widths and copied the matching files from the untouched build. No tolerance changes.
- Compared 12 local full-page Chromium captures across /, /about and /services at 390 and 1440 pixels, at rest and with the first CTA hovered, using reduced motion. One initially unpainted offscreen mobile image prompted scrolling through both builds before image decoding and capture. All 12 then matched byte for byte.
- Focused component and service navigation tests passed. Dev Container `npm run verify` passed lint, typecheck, 14 Vitest tests, production build and 17 Playwright checks including accessibility, responsive layout, GSAP scrolling and banner hover motion. The existing npm ESLint peer warnings remain. No hosted checks or deployment.
- To recover, revert this refactor as a unit including routes, imports, lockfile and visual baselines. Run `npm ci`, `npx --no-install next typegen` and `npm run verify` in the Dev Container. Restoring the old test suite also restores its known baseline and timing failures.
