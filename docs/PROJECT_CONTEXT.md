# Eduvion Global — Project context and handoff

Checkpoint: 18 December 2026 (Bangladesh time).

## Current handoff — 20 December 2026

The local stack includes pgAdmin, manual Next.js startup, Drizzle and the [readiness endpoint](../README.md#readiness). The production Docker stack passed local rehearsal. Jim reports Coolify v4.7.13 installed and the private GitHub repository connected with a read-only ED25519 deploy key. Follow [the hosted setup](deployment.md#hosted-coolify-configuration) for automatic Dev deployment from `develop` and manual Production from `main`. Hosted behavior remains unverified. Read [change notes](changes/) for decisions and [the note guide](CHANGE_NOTES.md) before committing. Earlier checkpoints below describe the state on their recorded dates.

## Why this file exists

This is a portable summary of the project for a new Codex or AI coding-agent session. Do not rely on access to the ChatGPT conversation that preceded this repository. Read AGENTS.md, ARCHITECTURE.md and REQUIREMENTS.md for authoritative coding instructions, architecture and scope.

## Owner and project

Jim is a software engineer familiar with layered business/data access architecture in ASP.NET Core, but new to Next.js, PostgreSQL, Docker and VPS hosting. Explain commands and meaningful tradeoffs step by step. The project is a new education consultancy platform for Eduvion Global, not a modification of the previous developer's code. Develop it incrementally instead of building every anticipated feature at once.

Phase 1: public website and authorized administrative backpanel. Client staff must be able to customize page content/options, navigation, footer, banners and logo. The detailed editor behavior, designs and page list are not yet finalized. Future opportunities include CRM, leads/integrations, student portal, application management, live chat and reporting. None should be implemented during initial scaffolding.

## Already decided

- Next.js + TypeScript, PostgreSQL + Drizzle ORM/Drizzle Kit (no Prisma), Docker Engine and Compose.
- Loosely coupled modular monolith: feature-owned business logic and repository/data access; one app deployment with a shared DB, one private network, clear contracts between modules. Avoid unnecessary microservices and extra infrastructure.
- Existing host Nginx serves HTTPS and will later reverse-proxy to the local app binding on the VPS. No Caddy or additional public reverse proxy.
- Local-first development; private repository recommended. No production changes without authorization.

## Server checkpoint

Hostinger Debian 13 amd64 VPS, 4 vCPU, approximately 16 GB RAM, approximately 200 GB plan storage. GoDaddy apex and wildcard DNS, canonical www redirect and wildcard Certbot certificate are configured. Static Coming Soon page served over HTTPS. Nginx, Git, Fail2Ban, automatic security updates and Hostinger firewall are configured. Docker CE 29.10.2 and Compose 5.8.1 verified via successful hello-world run. PostgreSQL/application containers are not deployed. Portainer, Coolify, Redis, monitoring and off-site backups remain optional or pending. Wildcard certificate renewal is manual and must be addressed before expiry; root SSH password access remains a known deferred risk. See dated inventory and constraints in OPERATIONS.md for details; recheck before deployment.

## Update — 19 December 2026

GitHub repository `TanjilurJim/eduvion-global` and the local Next.js scaffold exist. PostgreSQL 18 is the baseline. Use Laravel and phpMyAdmin comparisons when guiding Jim.

The original manual Dev policy was superseded on 20 December 2026. Dev follows `develop` and doubles as client acceptance. Production rebuilds from `main` after approval. Dev now follows signed GitHub pushes. Read [BRANCH_STRATEGY.md](BRANCH_STRATEGY.md) before changes. Routing and hosted deployment changes require authorization.

## Next task: local foundation

On `chore/docker-dev` targeting `develop`, Compose and VS Code now share the development stack. See README.md for startup. On 19 December the Docker build, Compose validation, Dev Containers CLI attachment, Git and npm access, lint, TypeScript, HTTP 200 and live source recompilation passed. The app ran as UID 1000 and reached db:5432. PostgreSQL 18 retained its cluster identifier across container recreation. No database host port was published.

Interactive VS Code reopening and browser Fast Refresh remain unverified. Later milestones verified production builds and Drizzle connectivity.

Continue the existing scaffold. Verify local Docker development and production builds before feature work. Include a reproducible dev and prod Docker configuration, PostgreSQL persistence, Drizzle connection/tooling, safe env templates, README, health check and smoke tests. Do not design the final business schema, install unrelated services or build future modules. Leave DNS/VPS unchanged.

After successfully validating the foundation, review Figma and final Phase 1 requirements with Jim before implementing the CMS. As milestones are completed, update this context with actual files, test results and pending decisions; do not promote assumptions into verified facts.

## Local Drizzle milestone

On `chore/drizzle-setup` targeting `develop`, the server-only Drizzle connection passed a read-only PostgreSQL check. Drizzle Kit generated an empty journal. Migration initialization passed on a temporary database with no business tables. Lint, type checks and the Next.js build passed. npm audit reported four moderate development tooling findings in the Drizzle Kit dependency chain and zero production findings. Reassess tooling updates before release. See README.md for commands.

## Local production rehearsal — 19 December 2026

Branch `chore/docker-production` targets `develop`. See [the results](changes/2026-12-19-production-docker.md) and [runbook](deployment.md). See the 20 December handoff above for the current deployment plan. No server access, deployment or production credentials were used.

The optional [pgAdmin rehearsal connection](../README.md#optional-local-production-simulation-in-pgadmin) was verified locally with both databases and with rehearsal access disabled. Reattach after container recreation. Hosted Dev and Production still require independent PostgreSQL provisioning.
