# 2026-12-22 — Start local Docker without an environment file
Branch `chore/local-compose-defaults` → `develop`

## Before and why
Fresh clones required manual credentials and competed with YepNext for port 3000.

## Change and scope
The local Compose override supplies defaults for the app, PostgreSQL and pgAdmin. It keeps the eduvion-dev project name and publishes the app on loopback port 3001. Existing overrides still work. The shared file no longer requires PostgreSQL variables before merging. The production override enforces the original checks. No schema changes.

## Trade-offs
Known credentials are suitable only for disposable local data. Keep existing overrides for initialized volumes. Use the base file together with the appropriate override.

## Verification and recovery
Parsed YAML and compared merged hosted settings to the previous configuration. Simulated missing, blank, customized and explicit URL inputs and checked pgAdmin registration. Docker was unavailable, so run the README development commands and health check on a Docker host. To revert, restore the previous files and supply matching local credentials before reopening. Keep volumes intact.
