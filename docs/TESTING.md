# Automated verification

Run project commands in the **Dev Container terminal**. The development image includes the locked Playwright Chromium headless shell and system libraries. Rebuild the Dev Container after the initial testing change or a Playwright upgrade. Run `npm ci` if an existing node_modules volume is stale. Use `npx playwright install chromium --only-shell` if only the user browser cache needs restoring. No host Node installation is required.

## Daily loop

1. Add or update a test for the feature. For a bug, demonstrate the failure first when possible.
2. Iterate with `npm test -- tests/unit/swipe.test.tsx`, `npm run test:watch` or another focused file. Use `npm run verify:quick` to check lint, types and all Vitest suites without building.
3. At completion run `npm run verify`. The command stops at the first failure. It runs lint, typecheck, Vitest, one production build and Playwright. It leaves Jim's manual development server alone. Never target a hosted site.
4. Inspect only the failing assertion and its nearby context. Full stage logs live in ignored .verification files. Browser screenshots and error context are under test-results. Use `PW_TRACE=1 npm run test:e2e -- -g "service deep links"` for a focused trace. Do not share traces containing sensitive fixtures.
5. After fixing failures run the full verification on final code. Record exact results and limitations in docs/changes. Avoid repeating an identical passing verification for documentation-only edits.

## Layers and boundaries

- Vitest runs TypeScript directly with explicit imports. jsdom and React Testing Library exercise synchronous components and pointer handling. A Node route test stubs both database outcomes. Use `npm run test:integration` for that contract and `npm run test:coverage` for a local V8 summary and HTML report. Coverage measures Vitest only.
- Playwright tests a fresh local production server on 127.0.0.1:3197. The port must be free. It deliberately overrides DATABASE_URL with a non-listening loopback destination to exercise HTTP 503. The readiness error in the server log is expected. No migration or live database is required. Add a disposable PostgreSQL 18 database for future persistence tests, never development or hosted data.
- Run `npm run build` before standalone browser commands after app edits. Use `npm run test:e2e` for all browser checks, `npm run test:a11y` for axe scans and `npm run test:visual` for screenshots. Check links without sending email, WhatsApp messages or forms.
- The two initial Linux Chromium hero baselines cover 390 and 1440 px with reduced motion and loaded fonts. Motion has its own test. Baselines are never written in normal runs. Review actual and difference images, get approval for intentional changes, then update only the affected case using `npm run test:visual -- -g "hero 390" --update-snapshots=changed` and review the diff. New baselines require explicit `--update-snapshots=missing`. Do not hide regressions by increasing tolerance.
- Automated axe scans for WCAG A/AA rules on the homepage and services page supplement manual keyboard, screen reader and contrast review. Chromium is the initial browser target. Other engines and complete visual coverage are future work.

## CI and cost

The Verify workflow runs for PRs to develop and main, or manual dispatch. It has read-only repository permissions and no deployment step. It builds the Docker development target with npm ci and runs the same verification command. Single-worker Chromium and two Vitest workers bound peak load. Traces are opt-in, obsolete runs are cancelled, and routine output stays short. Repository administrators can separately make Verify / application a required check.

Prefer this split to running all interactions in jsdom, which cannot verify real scrolling or rendering, or running every assertion in a slower browser. Reuse the Docker image for local runs. Browser installation increases development image size without adding Chromium to production. Keep Playwright and its browser revision together when updating. Review snapshots on upgrades.

**Ubuntu host**, optional clean CI rehearsal

```sh
docker build --target development -t eduvion-check .
docker run --rm --init --shm-size=1g -e CI=true eduvion-check npm run verify
```

