# 2026-12-19 — Rehearse the production Docker stack locally

Branch `chore/docker-production` → `develop` from `1eece09`

## Before and why

The Dockerfile ended in the interactive development target and the production override was empty. We needed a way to validate what hosted Dev and Production will run before changing the VPS.

## Change and scope

- Added dependency, builder, migration and runner stages. Only the builder opts into standalone output. The runner serves the traced Next.js app, static chunks and public files as UID 1000.
- Added a production override for app and PostgreSQL, plus an explicit migration job. Added first-initialization SQL for separate restricted roles and a blank environment template. No business tables or migrations changed.
- Added [rehearsal and rollback instructions](../deployment.md) and a [repeatable smoke check](../../scripts/check-production.mjs). Development retains manual startup and separate storage.

## Trade-offs

Pinning image digests requires deliberate updates. A separate migration image includes development tooling but keeps it out of the runner. The role bootstrap only runs on an empty volume. Existing databases need separately reviewed grants. Database readiness is independent of crash recovery. A database outage should not cause an app restart loop.

## Verification and recovery

On local amd64, both Compose configurations validated and blank production credentials failed validation. Standalone build, lint, type checks, HTTP 200, public and compiled assets, permissions, non-root execution and two empty-journal migration runs passed. The app restarted after a forced process exit. Stopping the isolated database produced 503. Recreating it preserved the migration journal and restored 200. No secret values were found in image metadata or build history. npm reported zero production dependency findings and four moderate development tooling findings.

A fresh development image initially lacked generated LayoutProps types. Running `next typegen` before `tsc --noEmit` passed without starting the server. The README records this clean-container check.

No application SQL was available to test. No hosted builds, VPS access, backup restore, DNS, Nginx or deployment changes occurred. For local failures stop only the rehearsal project, preserve its volume and review logs. For hosted rollback follow the runbook before switching traffic.

## Optional pgAdmin connection

Previously only the development database was reachable from pgAdmin. The [local helper](../../scripts/pgadmin-rehearsal.sh) imports a password-free registration once and connects two containers through an internal network. The application account can edit rehearsal data but lacks administrative privileges. The helper uses the current pgAdmin catalog layout to avoid duplicate registrations, so recheck it after pgAdmin upgrades.

Authenticated queries reached distinct server addresses. Repeated activation preserved both entries. Turning access off removed rehearsal DNS resolution while development queries still passed. Access was then restored. Use the [README instructions](../../README.md#optional-local-production-simulation-in-pgadmin) to disable or reconnect it. No hosted networking changed.
