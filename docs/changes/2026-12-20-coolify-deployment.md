# 2026-12-20 — Select the hosted Compose stack and split release policies

Branch `chore/coolify-deployment` → `develop` from `4104666`

## Before and why

Smart Scan selected the base Compose model and development template. These omit production settings. Jim reported installing Coolify v4.7.13 and connecting the private repository with a read-only ED25519 key. Dev should follow signed pushes to develop. Production remains manual.

## Change and scope

One [entry point](../../compose.coolify.yaml) combines the base and production files with a hosted-only credential override. The smoke test accepts its fixed non-secret marker. Existing local Compose files, database schema and Nginx configuration are unchanged. The [release guide](../deployment.md#hosted-coolify-configuration) covers environment keys, restricted webhook routing and review gates.

## Trade-offs

The third path prevents shared environment injection from giving raw administrator credentials to the application and migration services. Blank masks can be refilled by Coolify. This relies on the standard parser preserving literal values. The webhook accelerates Dev feedback but requires migration coordination and checking the actual deployed commit before client review.

## Verification and recovery

Docker Compose 5.5.1 validated local development and rehearsal configurations. With a clean archive plus the new files, all seven blank value tests failed as intended. Replayed v4.7.13's Compose flattening flags and compared the resulting services with the direct entry and production pair. Simulated shared env-file injection in a disposable project. Checked default service selection, restricted credentials, one-shot migration, HTTP readiness, static assets and loopback binding. After stopping PostgreSQL the endpoint returned 503. Recreation retained a probe row and the migration journal and restored 200. Removed the disposable stack and its volume. Lint passed.

The live parser, Nginx, webhook and hosted rollout were not exercised. Pause Dev triggers before a rollback. Restore the previous reviewed deployment configuration and compatible image, retain the scoped database volume and avoid falling back to the incomplete Smart Scan selection.
