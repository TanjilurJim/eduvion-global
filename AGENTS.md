# Eduvion Global project rules

Read [BRANCH_STRATEGY.md](docs/BRANCH_STRATEGY.md) before changes. Check the current branch, remind Jim of the intended merge target and flag any mismatch before editing, committing, pushing or releasing.

Read `docs/OPERATIONS.md`, `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md` and `docs/REQUIREMENTS.md` before planning or changing code. Keep these project rules outside the generated Next.js blocks.

Read [the Coolify runbook](docs/deployment.md#hosted-coolify-configuration) before release work. A push or merge to `develop` can trigger an automatic GitHub webhook deployment to https://dev.eduvion-global.com. Treat it as a deployment action requiring authorization. Production from `main` is manual only with explicit approval. Use `/compose.coolify.yaml` for both hosted sites. Preserve host Nginx and wildcard SSL, Coolify Custom (None) proxy mode and SSH-only dashboard access. Only the exact signed GitHub webhook endpoint may be exposed from Coolify. Require explicit authorization for VPS changes.

## Change history

Before editing, read the relevant [dated notes](docs/changes/) and current [guides](docs/README.md). Include one new `docs/changes/YYYY-MM-DD-topic.md` in every authored commit using [the template](docs/CHANGE_NOTES.md). Record the branch, prior behavior, purpose, implementation, scope, trade-offs, verification and recovery. Review the staged diff and note together. Merge commits inherit the original notes.

## Local development

Jim prefers the VS Code **Dev Containers: Reopen in Container** workflow used in Yepnext. Check the setup status in docs/PROJECT_CONTEXT.md first. Label commands for the Ubuntu host or the container terminal. Run Node.js, npm and project tooling in Docker and keep host Node.js optional. Keep Next.js startup manual in local development. Jim uses `npm run dev` and Ctrl+C in the attached terminal. Record verified setup and troubleshooting steps in README.md.

## Website components

Keep public routes in `src/app/(website)` and feature content and components in `src/frontend/modules`. Check `src/frontend/shared/components` and shadcn/ui before introducing a new primitive. Add only needed components, review changes to dependencies and styles, and preserve Eduvion branding, accessibility and motion. See [architecture](docs/ARCHITECTURE.md).

## Feature verification

- For every feature or behaviour change, write or update relevant automated tests in the same change. Reproduce bug fixes with regression tests. See [TESTING.md](docs/TESTING.md).
- Run focused tests in the Dev Container while editing. At feature completion run `npm run verify` on the final code. This includes lint, type checks, Vitest, the production build and Playwright. Resolve regressions and rerun until green. Report concrete blockers and skipped checks if verification is incomplete.
- Keep token use low. Read targeted files, run the narrowest relevant test while iterating, and inspect only the failing assertion and relevant log excerpt. Report totals and remaining risks. Avoid pasting passing logs, traces or screenshots unless requested or necessary. Reuse a passing full run for unchanged code.
- Never weaken assertions, suppress failures or automatically accept changed screenshots. Review visual differences and obtain Jim's approval before replacing existing baselines. Use synthetic fixtures, isolated databases and local browser servers. Do not send messages or trigger deployments from tests.
- Record tests and results in the dated note. Verification does not authorise a push, merge or release.

## Production decisions

- Build incrementally to production standards from the first milestone. A cached Docker image or a convenient local setup alone never justifies a technology or version choice.
- For significant decisions, compare viable alternatives and explain the recommendation using support lifetime, maturity, compatibility, security, maintainability, expected load and upgrade or migration risks. Verify version and lifecycle claims against official sources.
- Keep development and production on the same major versions. PostgreSQL 18 is the agreed baseline for both. Review and test patch updates regularly, pin production images by digest and plan major upgrades with tested backups and recovery steps.
- Document approved decisions and their rationale in the relevant project docs. Explain setup step by step, using Laravel and phpMyAdmin comparisons where helpful.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
