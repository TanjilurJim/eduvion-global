# 2026-12-25 — Automated verification and student services
Branch `chore/automated-testing-foundation` → `develop`

## Before and why
Landing-page checks lived in temporary browser sessions. Future agents needed repeatable regression tests, concise feedback and a verification gate. The home page conflated the six application steps with service coverage and had limited contact routes.

## Change and scope

The shared footer now balances eight Explore links across two columns of four to reduce footer height. Browser tests check the rendered rows and columns at each viewport.
AGENTS.md requires relevant tests per feature and final verification. See [testing](../TESTING.md) for the Docker development target, Playwright server, Vitest suites, accessibility checks, initial Linux screenshot references, CI workflow and scripts. Align Node types with the container runtime. Production runners do not install browsers.

Share nine service definitions between the animated homepage overview and /services. Keep the six steps under /#process. Share a footer with contact, social and internal links. Newsletter requests open an email draft for manual processing. No list provider, automated email, data storage or schema change. Darken orange text on pale backgrounds for contrast.

## Trade-offs
The local image is larger. Browser execution is serial to limit resource usage. Visual comparisons cover the hero only. Health checks exercise both mocked outcomes plus a real HTTP failure path, with no live database. Automated accessibility scans are limited to the pages and states tested. Loan, insurance and transfer descriptions are editorial summaries of the supplied service headings and should be confirmed before publication.

## Verification and recovery
In the Dev Container, npm run verify passed lint, type checking, 11 Vitest tests, production build and 16 Chromium checks. Reviewed desktop and phone baseline images and inspected the service guide and footer locally. Never submitted an enquiry. No GitHub branch protections or deployment settings changed.

To recover, revert the feature change, rebuild the development container and restore dependencies with npm ci. There is no persisted subscriber data or migration to undo.
