# 2026-12-19 — Add database readiness and a searchable change history

Branch `feature/health-check` → `develop`

## Before and why

The CLI could query PostgreSQL, but a monitor could only tell whether the web server answered. A working homepage could hide a failed database connection. Five project guides lived at the root and Git history alone did not explain earlier decisions.

## Change and scope

- Added one dynamic route, `GET /api/health`, and a smoke test. The route and CLI share `checkDatabase()` in `src/infrastructure/database/index.ts`. A successful read returns 200. Failure returns 503. Neither response exposes credentials or errors. No tables, migrations, deployment settings or running services changed.
- Moved five guides under `docs/`, including renaming `AGENTS (2).md` to `OPERATIONS.md`. Kept the root README and agent entry point. Added an index, template and a local pre-commit reminder.

## Trade-offs

One small query per request catches database failures but adds load. Use a modest polling interval. The probe cannot prove that business tables exist. Manual server startup remains intentional. The local hook catches missing files, while humans review whether the note is useful. Other clones must enable it separately.

## Verification and recovery

Lint, TypeScript, the Drizzle CLI check and the production build passed. Two isolated production server processes returned 200 with local PostgreSQL and 503 with an unreachable address. Both had exact status-only JSON and no-store headers. No VPS or hosted monitoring was tested.

For a 503, follow [readiness troubleshooting](../../README.md#readiness). If removing the route, remove any dependent monitor first. There is no database rollback. To undo the local hook configuration in a clone that had no previous override, run `git config --local --unset core.hooksPath`.
