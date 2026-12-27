# Eduvion Global

[Documentation index](docs/README.md) · [Change history](docs/changes/) · [Before committing](docs/CHANGE_NOTES.md)

## Website UI

The public routes in `src/app/(website)` re-export pages from `src/frontend/modules/home`, `about` and `services`. Shared navigation and footer live in `src/frontend/shared/components/layout`. Reusable banners live in `common`. Use the [local shadcn Button](src/frontend/shared/components/ui/button.tsx) for actions and compose a single link with `asChild` for navigation.

```tsx
import { Button } from "@/frontend/shared/components/ui/button";

<Button asChild variant="wave">
  <a href="#contact">Talk to a counsellor</a>
</Button>
```

Use the default variant for orange CTAs, `secondary` for companion links and `unstyled` for controls whose styling belongs to the surrounding component. Set the button type explicitly in forms. Edit brand values in `src/frontend/shared/styles/theme.css` and button styles in `src/frontend/shared/components/ui/button.css`. The imports in `src/frontend/globals.css` control cascade order. The aliases in `components.json` point to local source. Review new shadcn components for required theme tokens and conflicting utility classes before adopting them. Do not overwrite customized primitives.

In the **Dev Container terminal**, run `npm ci` after switching to this dependency lockfile. If generated types reference old page paths after a route move, run `npx --no-install next typegen` before verification.

## Automated checks

Rebuild the VS Code Dev Container after the testing image change. In the **Dev Container terminal**, run `npm ci` if the existing dependency volume is stale. Use `npm run verify:quick` while editing and `npm run verify` at feature completion. The browser suite starts and stops a local production server on port 3197. Keep normal development startup manual. See [testing and troubleshooting](docs/TESTING.md).

## Production Docker

For hosted Dev and Production select [compose.coolify.yaml](compose.coolify.yaml) and review [Coolify setup and limitations](docs/deployment.md#hosted-coolify-configuration).

Use the [isolated production rehearsal](docs/deployment.md) for builds, migrations, readiness and recovery checks. Use a separate project and environment file to protect local development data.

## Local development

Start Docker Desktop (Linux containers) or Docker Engine with Compose. No local `.env` is required. In VS Code with Dev Containers installed, choose **Dev Containers: Reopen in Container**. In the attached terminal run `npm run db:check` and then `npm run dev`. Open [Eduvion](http://localhost:3000). Stop any other container publishing port 3000 before starting Eduvion.

Use these public defaults only with disposable local data. The web ports bind to loopback and PostgreSQL stays inside Docker. Hosted deployments and production rehearsals require separate credentials.

### Local pgAdmin

Open [pgAdmin](http://localhost:5050) with `admin@example.com` and `local-eduvion-pgadmin`. Expand **Servers → Eduvion Local** and enter `local-eduvion-db` for PostgreSQL. The app connects to `db:5432/eduvion` as `eduvion_admin`.

Keep an existing `.env` when reusing volumes. PostgreSQL and pgAdmin retain the credentials used on first startup. For custom settings, use [.env.example](.env.example) as an optional template. A blank `DATABASE_URL` is derived from the database fields. Use URL-safe passwords. If you change `APP_PORT`, update any explicit `APP_URL` too. Never commit local overrides.

The named volume `pgadmin_data` preserves account settings and server registrations. Defaults are applied on first initialization. Change an existing login in pgAdmin. The development stack starts pgAdmin independently of the Next.js process.

### Optional local production simulation in pgAdmin

With local pgAdmin and the [rehearsal database](docs/deployment.md) running, use the Ubuntu terminal at the repository root. This assumes the default project names and database name.

```bash
./scripts/pgadmin-rehearsal.sh on
```

Refresh **Servers** in [pgAdmin](http://localhost:5050). Keep using your existing pgAdmin login.

| Server | Host | Role | Password source |
| --- | --- | --- | --- |
| Eduvion Local | `db` | `eduvion_admin` | `POSTGRES_PASSWORD` or the local default above |
| Eduvion Production Simulation | `rehearsal-db` | `eduvion_app` | `APP_DB_PASSWORD` in `~/.config/eduvion/rehearsal.env` |

Both databases are named `eduvion`. Check the server label before editing data. The rehearsal role can modify application data but cannot administer the cluster or view the private migration journal. The helper never imports a password.

Run `./scripts/pgadmin-rehearsal.sh off` to disconnect the optional network. This keeps the saved server entry. Finish any open transactions first. Run `on` again after either container is recreated. Neither stack requires the other to start.

### VS Code

Open the project folder, press Ctrl+Shift+P and select **Dev Containers: Reopen in Container**. VS Code attaches to the Compose app in `/app`. Compose starts PostgreSQL and keeps the workspace running. In the integrated terminal, run `npm run dev` to start Next.js. Open [localhost:3000](http://localhost:3000). Save a change to `src/frontend/modules/home/home-page.tsx` to test hot reload. Press Ctrl+C in that terminal to stop Next.js while keeping PostgreSQL and the workspace running.

Run `npm run lint` or `git status` in the attached terminal. Use **Dev Containers: Rebuild Container** after changing the Dockerfile. Dependencies and Next.js caches have separate volumes. If the lockfile changes, run `npm ci` in the container and restart Next.js with `npm run dev`. Closing the Dev Container stops the stack.

On a fresh container, run `npx --no-install next typegen && npx --no-install tsc --noEmit` before checking types. Next.js generates route types such as `LayoutProps` during type generation, dev startup or a build.

On Windows, Dev Containers runs `.devcontainer/setup-git.mjs` on start. For a trusted checkout mounted through Docker's Windows drive sharing (`drvfs`), the helper trusts only `/app` if ownership differs. If the tracked container configuration uses LF in Git and CRLF on disk, it enables `core.autocrlf=true` unless Git already specifies a line-ending preference. These settings belong to the container user. Native Ubuntu mounts skip this setup.

If Git reports dubious ownership or unexpected file changes, run `git status -sb` and `git ls-files --eol .devcontainer/devcontainer.json` in the container terminal. Compare with the host before discarding any changes. For an existing Windows Dev Container, run `node /app/.devcontainer/setup-git.mjs` once to apply the setup immediately.

### PowerShell or Ubuntu terminal alternative

Use the same stack without the editor. Run each command as needed.

```bash
docker compose -f compose.yaml -f compose.dev.yaml config --quiet
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
docker compose -f compose.yaml -f compose.dev.yaml ps
docker compose -f compose.yaml -f compose.dev.yaml exec app npm run dev
docker compose -f compose.yaml -f compose.dev.yaml down
```

The app binds to loopback. PostgreSQL is available inside Compose at `db:5432`. Keep the same project name to reuse local data. Adding `-v` to `down` deletes the database volume.

See [branch and release conventions](docs/BRANCH_STRATEGY.md) for the separate hosted environments.

## Drizzle and PostgreSQL

Run these commands inside the app container. If the dependency volume predates this branch, stop Next.js and run `npm ci` first. Compose supplies `DATABASE_URL` using host `db`. Import `getDatabase` from `@/infrastructure/database` only in server-side Node.js code.

1. Run `npm run db:check` for a read-only connection test.
2. Re-export approved module tables from `src/infrastructure/database/schema.ts`. Run `npm run db:generate` to generate SQL and metadata under `drizzle/`. An empty schema produces no SQL.
3. Review the SQL, confirm the local target, then run `npm run db:migrate` to apply pending migrations. Commit schema changes, SQL and metadata together.

Production migrations require a separate reviewed release step and a tested backup. Never run migrations automatically on app startup.

## Readiness

With `npm run dev` running, open [GET /api/health](http://localhost:3000/api/health) or run `node scripts/check-health.mjs` in a second container terminal. Expect HTTP 200 and `{"status":"healthy"}`. The endpoint runs a read-only PostgreSQL query on every request. HTTP 503 and `{"status":"unhealthy"}` mean the check failed. Check the database service and run `npm run db:check` inside the app. A connection refusal from localhost may mean Next.js itself is stopped.

For a failure test, start a separate process inside the container with `DATABASE_URL=postgresql://127.0.0.1:1/test npm run start -- -H 127.0.0.1 -p 3212` after `npm run build`. Run `node scripts/check-health.mjs http://127.0.0.1:3212 unhealthy` in another terminal, then stop the test server with Ctrl+C. This leaves the running database and local credentials unchanged.
