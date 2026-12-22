# Eduvion Global — AI coding agent instructions

Last infrastructure checkpoint: 18 December 2026 (Asia/Dhaka), after the successful VPS Docker installation.
Scope: the entire Eduvion Global repository. Read this file before scaffolding, changing Docker configuration, or preparing deployment.

## Required project context — read before any code changes

Read the adjacent `PROJECT_CONTEXT.md`, `ARCHITECTURE.md` and `REQUIREMENTS.md` in full before proposing a plan or generating code. They carry the project decisions into local and future Codex sessions; do not assume access to ChatGPT conversation history or project memories. If missing or contradictory, ask Jim before making material decisions. Read ../README.md when it exists for actual commands and layout.

- Approved architecture: loosely coupled modular monolith; one Next.js application, one PostgreSQL instance, feature-owned business logic and data access with explicit module contracts. Avoid cross-module repository imports, circular dependencies, unnecessary abstraction and premature microservices.
- Phase 1: public website and protected administrative CMS to customize page content/options, navigation, footer, banners and logo. Future CRM, chat, student portal, applications and integrations are deferred. Do not scaffold future features.
- First local task: foundation only (Next.js, TypeScript, Docker/Compose, PostgreSQL, Drizzle and a local smoke test). No final UI, authentication provider or business schema until the applicable requirements are agreed.
- Explain the plan in beginner-friendly terms; preserve these documents and update them with approved architectural or scope changes. Keep the actual setup commands in README.md. No VPS changes or deployment without explicit authorization.

## 1. Project goal and working style

Build an original, production-ready Eduvion Global web application using Next.js, TypeScript, Docker and PostgreSQL, first working locally and then deployable to the existing Hostinger VPS. The owner is a software engineer but new to Next.js, PostgreSQL, Docker and VPS administration. Explain each important architectural decision and command in plain language. Prefer conventional, maintainable solutions; do not add infrastructure just because it is available.

- Inspect the repository, package manager, existing configuration and user requirements before generating code. Preserve existing work and avoid resetting an existing project.
- If starting from scratch, recommend Next.js App Router and TypeScript. Choose a supported stable Next.js release and compatible active Node.js LTS; pin versions and commit the package lockfile.
- PostgreSQL is the chosen database and Drizzle ORM is the approved, required data-access library (owner decision). Do not install Prisma or introduce a second ORM. Use Drizzle Kit for schema migrations. Do not impose a schema without business requirements.
- Business features may later include CRM/student and consultant portals, lead processing, and live chat; do not build or provision them solely based on this note.
- Build and test locally first. Do not SSH into the VPS, change DNS, activate public endpoints, alter Nginx, or deploy without explicit authorization.
- Never invent installed software or claim tests ran when they did not. Ask for command output if verification is unavailable.

## 2. Existing VPS: verified facts vs pending work

| Item | State at checkpoint |
| --- | --- |
| Provider | Hostinger VPS |
| OS | Debian GNU/Linux 13 (Trixie), x86_64/amd64; observed release 13.8 |
| Resources | 4 vCPU, roughly 16 GB RAM (15 GiB reported), 200 GB plan storage (197 GiB root filesystem observed) |
| Domain | eduvion-global.com; canonical website https://www.eduvion-global.com |
| Public IPv4 | 191.215.54.234 |
| DNS host | GoDaddy; observed nameservers ns27.domaincontrol.com and ns28.domaincontrol.com |
| DNS records | A @ → VPS IPv4; A * → VPS IPv4; CNAME www → eduvion-global.com |
| Wildcard DNS verification | GoDaddy authoritative DNS, Google and Cloudflare returned the VPS IP for test.eduvion-global.com |
| Nginx | Host-installed, running, listening on TCP 80/443; version 1.26.3 observed at installation |
| Website | Static Coming Soon page; current HTTPS apex request returns 301 to www then 200; wildcard HTTPS test also redirected to www |
| Certbot | Installed; manual DNS-01 issued a certificate for both eduvion-global.com and *.eduvion-global.com |
| Certificate expiration | 2027-03-17 17:32:21 UTC; 23:32:21 Bangladesh time |
| SSL renewal | NOT automated; renewal and safe Nginx reload must be planned before expiry |
| Git | Installed; observed v2.47.3 |
| Fail2Ban | Installed, running; sshd jail active; 5 failures in 600 seconds → initial 3600-second ban; increasing ban option was proposed, not separately verified |
| Unattended upgrades | Configured: periodic package-list updates and unattended upgrades enabled; timer active, dry run had no visible errors |
| Hostinger managed firewall | eduvion-production active, rules applied; incoming TCP 22, 80, 443 accepted from any source, remaining incoming traffic dropped; SSH login verified and VPS curl returned expected website response |
| SSH | Root password login currently allowed. SSH key and non-root hardening explicitly deferred by owner; do not describe server as fully hardened |
| Docker Engine | Installed from the official Docker Debian repository; Docker CE 29.10.2, build 57d3ebd; systemd service enabled and active |
| Docker Compose | Installed and verified, v5.8.1 (CLI plugin: docker compose) |
| Docker runtime / build tools | containerd.io 2.4.3 and Buildx 0.39.1 installed, as shown in APT output |
| Docker smoke test | Verified: docker run --rm hello-world successfully pulled the amd64 image and printed Hello from Docker! on 18 December 2026 |
| Portainer / Coolify | Neither installed at the original checkpoint. Jim reported Coolify v4.7.13 installed on 20 December 2026. |
| PostgreSQL / pgAdmin | Planned, not verified installed |
| Redis | Optional, only when justified; not verified installed |
| Uptime Kuma / Beszel / Restic | Planned, not verified installed |
| Next.js application | No deployment or repository contents verified at checkpoint |

Confirm current state before provisioning. The IP, versions, expiry and host configuration may change; this is a dated snapshot, not a live inventory. Keep this document updated after verified changes; do not include passwords, private keys, tokens or secret values. The host address and detailed operational inventory are intended for a private repository; remove operational identifiers before publishing publicly.

## 3. Architecture decisions (approved and recommended)

Approved: keep existing host Nginx; do not install Caddy or a second public reverse proxy. Dockerize the application/database; retain the existing canonical www redirect. Use PostgreSQL with Drizzle ORM, not MySQL or Prisma. Do not install Node.js/npm, PostgreSQL, Redis or PM2 directly on Debian for this app. No public PostgreSQL or Redis ports.

Recommended working layout (illustrative, confirm available host port before deployment):

```text
Browser
  HTTPS / WSS :443 (HTTP :80 redirects to HTTPS)
        |
Hostinger managed firewall
        |
Existing host Nginx + Let's Encrypt wildcard TLS
        |
127.0.0.1:3000 on VPS (Docker published loopback only)
        |
Next.js container :3000
        |
Private Docker network --> PostgreSQL service :5432 (persistent volume)
                       --> Redis :6379 (optional)
```

- Nginx runs on the HOST, not in the application Compose stack. Keep host ports 80/443 reserved for Nginx. Do not run Traefik or Caddy on those ports.
- Use host-loopback port mappings for HTTP services accessed by host Nginx, e.g. `127.0.0.1:3000:3000`. Next.js itself must listen on 0.0.0.0 inside its container so Docker forwarding works.
- For container-to-container communication use Compose service DNS names, e.g. `db:5432`, never localhost or public DNS. Use a dedicated per-environment network and avoid publishing database ports in production.
- For local DB clients, optionally publish PostgreSQL only on loopback via the development override, selecting a free port. Use distinct local and production credentials, volumes and project names. Never point local code at production data by default.
- Nginx terminates public TLS. Do not copy the VPS certificate/private key into app containers or images. Wildcard SSL covers the apex explicitly and first-level subdomains, not nested names.
- Wildcard DNS only points names to the host. Every deployed service still needs routing and access control. Existing explicit DNS records can override the wildcard. Unknown hosts currently may redirect to the main website; review a fail-closed catch-all when setting up production virtual hosts.
- Existing cert paths:
  - /etc/letsencrypt/live/eduvion-global.com/fullchain.pem
  - /etc/letsencrypt/live/eduvion-global.com/privkey.pem
- Existing Nginx site config observed at /etc/nginx/sites-available/eduvion-global.com, enabled via symlink. Inspect effective config with nginx -T before any change. Preserve Coming Soon page until authorized cutover.
- Later, configure proxy headers (Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto), streaming behavior and appropriate request limits. Trust forwarded headers only from controlled proxies. Run nginx -t before any reload.
- Text chat over WebSocket/WSS or Socket.IO can use existing HTTPS 443 with proper proxy upgrade configuration; no extra public chat port by default. Consider Redis only for genuine queue/cache/presence or multi-instance requirements.
- Follow [the hosted deployment guide](deployment.md#hosted-coolify-configuration) for automatic Dev and manual Production. Keep Custom (None) proxy mode, host Nginx, wildcard TLS and SSH-tunnel dashboard access. Only the exact signed webhook endpoint may be public.
- Prefer SSH tunnels/VPN or restricted authenticated access for management dashboards. Do not expose the Docker API, sockets, database, Redis or administrative web UI publicly by default. Hostinger firewall is not a replacement for restrictive Docker port bindings and application authorization.

## 4. Local-first Docker deliverables

When asked to create or dockerize the project, adapt these suggested files to the actual repository. If none exist, this is a proposed convention, not an assertion of current files.

| File | Purpose |
| --- | --- |
| Dockerfile | Multi-stage production image; optionally a separate dev target |
| .dockerignore | Exclude local deps, build artifacts, VCS data and secret files from build context |
| compose.yaml | Common service definitions and persistent volume(s) |
| compose.dev.yaml | Local-only settings, bind mounts/hot reload, optional localhost DB port |
| compose.prod.yaml | Production overrides, built image, restart policies and loopback app port |
| drizzle.config.ts | Drizzle Kit PostgreSQL configuration; load environment securely |
| src/infrastructure/database/schema.ts (or schema/ entry point) | Aggregate module-owned typed schema definitions |
| src/infrastructure/database/index.ts | Server-only Drizzle database connection |
| drizzle/ | Version-controlled generated SQL migrations and metadata |
| .env.example | Safe variable names and placeholders only |
| .gitignore | Prevent secret files, local DB data and artifacts from being committed |
| README.md | Exact local start/stop, tests, migrations and troubleshooting |
| docs/deployment.md | Deployment steps for the existing Nginx VPS, rollback and backup procedures |

- Use current Docker Compose plugin syntax (`docker compose`), not legacy `docker-compose`. Do not add obsolete top-level Compose version keys. Validate merged configurations with `docker compose ... config --quiet` without printing resolved secrets.
- Prefer multi-stage Docker builds: locked dependency installation, build stage, lean runtime running as a non-root user. Use Next.js standalone output if appropriate, including required public and static assets; validate the resulting image and startup command.
- Keep runtime dependencies and platform-specific binaries compatible with the amd64 VPS; for deployment images built on ARM workstations, build/test for linux/amd64 or build on target/CI.
- Prefer stable, versioned base images and Postgres major versions compatible with the stack; do not use unqualified latest tags. Update deliberately and document version choices. Do not change a running database major version in place without an upgrade/restore plan.
- Use named volumes for durable database data, with mount location matching the selected Postgres image major version. Rebuilding/removing the app container must not erase data. Never run `docker compose down -v`, volume prune, or destructive migrations on production without explicit approval and a recovery plan.
- Configure database health checks (e.g. pg_isready) and startup readiness; app should handle transient DB failures as well as initial readiness. Add an application health endpoint that reveals no sensitive information. Do not invent credentials or bake them into health checks or image history.
- Drizzle is required. Commit generated SQL migrations and metadata, use a non-destructive migration workflow and an explicit reviewed production migration command. Do not run development schema resets or drizzle-kit push against production. Test migrations against disposable local data; back up before production schema changes.
- Do not copy host node_modules into image; use lockfile installs (npm ci for npm). Avoid bind mounts over built files in production. Make dev hot reload reliable on Windows/Linux; separate node_modules volume if needed.
- Add reasonable restart policy for long-running production services, logging rotation and graceful shutdown. Size resources for a single 4-vCPU/16-GB host without claiming capacity for any particular traffic.
- Keep local development, staging and production isolated: distinct credentials, databases, volumes, project names and host ports. Use environment-specific configuration rather than duplicating business code.

### Drizzle ORM implementation conventions

- Install compatible stable releases of `drizzle-orm` and `drizzle-kit`; use `drizzle-kit` as a development/tooling dependency. Prefer the PostgreSQL `pg` (node-postgres) driver with a reusable, bounded connection pool for the long-running Node.js container. This driver is a recommended implementation default, not an additional owner decision. Use the existing driver if the repository already has a compatible choice.
- Use PostgreSQL dialect in `drizzle.config.ts`, schema paths pointing to the actual TypeScript schema, and a migration output directory such as `./drizzle`. Load DATABASE_URL from the execution environment; fail clearly when missing. Do not put real database credentials in config.
- Keep database access in server-only modules (Node.js runtime, not client components). Use parameterized Drizzle queries, transactions for atomic changes, foreign keys, constraints, and indexes guided by actual query patterns. Avoid unnecessary indexes and do not expose raw DB errors to browsers.
- Recommended package scripts: `db:generate` → `drizzle-kit generate`, `db:migrate` → `drizzle-kit migrate`, optional `db:studio` → `drizzle-kit studio` for local use only. Check the chosen versions' official docs and adapt syntax, script names and paths to the real project.
- Generate migrations locally, review the SQL, and commit it. Apply migrations using an explicit one-shot Compose migration job or documented equivalent that includes the necessary CLI dependencies and migration files, separate from the lean Next.js runtime. Do not run migrations on every application startup or concurrently from multiple replicas.
- Run the migration job on the same private Docker network as PostgreSQL, after DB readiness. Environment-specific runtime credentials must be securely supplied to that job. Do not use the application runtime image for migrations unless it actually contains the needed tooling and files. Prefer separate restricted application and migration database roles for production; do not use a database superuser for normal application queries.
- For local CLI access outside containers, use a local-only database port and the appropriate localhost DATABASE_URL; inside Compose use service hostname `db`. Do not reuse production URLs or credentials locally.
- pgAdmin remains an optional browser-based PostgreSQL administration GUI; Drizzle Studio is optional development tooling, not a publicly exposed production admin dashboard.

## 5. Environment variables and secrets

Example variable names only (adjust to actual libraries):
- DATABASE_URL (server-only; Drizzle and Drizzle Kit use this value; example structure postgresql://USER:PASSWORD@db:5432/DBNAME, with encoded credentials as needed)
- POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD (actual values supplied securely at runtime)
- APP_URL or equivalent canonical URL, HTTPS in production; localhost in development
- AUTH_SECRET or equivalent only if chosen auth library requires it
- REDIS_URL only if Redis is introduced

Never expose server credentials through NEXT_PUBLIC_*; these values are bundled for the browser and generally fixed at build time. Keep actual env files out of Git and image build context; runtime secrets from securely provisioned env files or secret storage. Explicitly whitelist non-secret build arguments. Never log secret values, put them in screenshots, or print resolved production Compose config. Keep .env.example committed with placeholders; restrict permissions on actual VPS env files. Do not ask user to paste secrets into chat.

## 6. Local workflow and acceptance criteria

For the suggested file split, document the exact commands for the implemented stack, such as:

```bash
docker compose -f compose.yaml -f compose.dev.yaml config --quiet
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
docker compose -f compose.yaml -f compose.dev.yaml ps
docker compose -f compose.yaml -f compose.dev.yaml logs -f app
# In another terminal run docker compose -f compose.yaml -f compose.dev.yaml exec app npm run dev
curl -f http://localhost:3001/
docker compose -f compose.yaml -f compose.dev.yaml down
```

The local app defaults to host port 3001 with no .env required. On Windows, use curl.exe if needed. The down command should preserve named volumes.

Before reporting completion:
1. Confirm Next.js build, lint and type checks/tests as present in repository.
2. Confirm Compose config and successful running app/database, DB connectivity and health.
3. Verify application is reachable locally, database changes persist across restarts, and secrets are not shipped in images or tracked files.
4. Verify no unwanted public bindings in prod Compose; document expected host ports and service networking.
5. Report exact commands and test outputs, untested items, files changed and any design decisions the user did not specify. If Docker isn't available in execution environment, say so and provide reproducible user commands instead of claiming tests passed.

## 7. Eventual VPS deployment — not authorized by this file

Before deployment, confirm current versions and connectivity on the VPS:
```bash
cat /etc/os-release
docker --version
docker compose version
systemctl is-active docker
docker ps
docker run --rm hello-world
nginx -t
certbot certificates
ss -tulnp
```

Docker is already working on the VPS as of the checkpoint. Do not reinstall it or downgrade it just to match a tutorial. Verify again before deploying. If a different host lacks Docker, follow the official Docker Debian 13 repository installation guide. Check for conflicting packages and existing containers before replacing anything. Do not install or remove packages blindly.

- Verify public site and SSH from a separate client after firewall or Nginx changes. Current firewall only permits inbound 22/80/443; no extra inbound ports needed for the normal app architecture.
- Before deploying, verify authorized Coolify access to TanjilurJim/eduvion-global, verify the signed push webhook for develop and manual-only mode for main, provision environment values and document image tags and rollback.
- Run Compose production build/start with validated config, ensure DB healthy, run reviewed migrations, test app directly on loopback, then switch Nginx route from Coming Soon to app only with permission. Verify HTTPS, redirect, app routes and health. Keep prior Nginx config and app image/backup for rollback.
- Prefer private PostgreSQL and pgAdmin access (e.g. SSH tunnel). For staging/dev routes, require authentication or private access. Keep wildcard DNS without indiscriminately exposing service dashboards.
- Confirm certificate renewal strategy: existing manual DNS challenge will not renew unattended without suitable automation; operate an approved DNS integration/hooks or renew manually well ahead of expiry and reload Nginx after renewal. Do not assume Certbot timer alone solves it.
- Back up DB with a consistent PostgreSQL-native dump or appropriate backup method plus encrypted off-host backups (Restic or equivalent). Set retention and test restores. Do not treat a raw copy of a live Postgres volume as a verified consistent backup.
- Monitoring: Uptime Kuma for availability, Beszel for host/container metrics, alerts and logging as needed. Keep optional services deferred until necessary.
- Before processing real student/customer data, revisit deferred SSH hardening, access controls, secure admin dashboard access, backups, privacy protections and patching. Current root password login is a known residual risk; respect owner's deferment rather than secretly changing it.

## 8. Official references

- Next.js self-hosting: https://nextjs.org/docs/app/guides/self-hosting
- Docker on Debian: https://docs.docker.com/engine/install/debian/
- Docker port publishing: https://docs.docker.com/engine/network/port-publishing/
- Nginx reverse proxy: https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/
- Nginx WebSocket proxy: https://nginx.org/en/docs/http/websocket.html
- Hostinger managed firewall: https://www.hostinger.com/support/8172641-how-to-use-a-managed-vps-firewall-at-hostinger/
- Coolify custom proxy: https://coolify.io/docs/core/networking/proxy/custom/overview
- Drizzle PostgreSQL: https://orm.drizzle.team/docs/get-started-postgresql
- Drizzle migration workflow: https://orm.drizzle.team/docs/migrations
