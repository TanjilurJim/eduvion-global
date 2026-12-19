# Production Docker rehearsal

This procedure runs on the Ubuntu workstation from the repository root. It uses the same Dockerfile intended for hosted Dev and Production. No live server configuration is implied. The [release policy](BRANCH_STRATEGY.md) still requires separate approval for each hosted deployment.

## What runs

| Target | Purpose |
| --- | --- |
| `development` | Dev Containers and the manual `npm run dev` workflow |
| `dependencies` | Install the committed lockfile with `npm ci` |
| `builder` | Build the optimized standalone app without database credentials |
| `runner` | Run `node server.js` as the unprivileged Node user, including public and static assets |
| `migrate` | Run Drizzle Kit once with migration credentials, then exit |

The final Dockerfile stage is the runner. Only the builder sets `BUILD_STANDALONE=1`, preserving regular Next.js builds in development. Docker builds require network access for dependencies and the starter page's Google fonts. Update the pinned Node and PostgreSQL digests deliberately after reviewing security updates and testing both environments.

## Prepare an isolated local stack

Choose an unused loopback port and a unique project name. Use a file outside the repository because the Dev Container mounts the whole workspace. Run these Bash commands in the same Ubuntu terminal. The initial setup creates a private file only if it does not exist. Keep it for subsequent runs against the same volume.

```bash
config="$HOME/.config/eduvion/rehearsal.env"
mkdir -p "$(dirname "$config")"
if [ ! -e "$config" ]; then
  (umask 077
   while IFS= read -r line; do
     case "$line" in
       *_PASSWORD=) printf '%s%s\n' "$line" "$(openssl rand -hex 32)" ;;
       *) printf '%s\n' "$line" ;;
     esac
   done < .env.prod.example > "$config")
fi

eduvion_rehearsal() {
  docker compose --env-file "$config" -p eduvion-rehearsal \
    -f compose.yaml -f compose.prod.yaml "$@"
}
eduvion_rehearsal --profile tools config --quiet
eduvion_rehearsal build app migrate
eduvion_rehearsal up -d --wait db
```

Shell exports take precedence over environment files. Use a clean terminal without exported database settings. Avoid printing resolved Compose configuration. Use distinct URL-safe hex passwords and a simple database identifier. The URLs are assembled inside Compose. Never reuse the local credentials on a server.

## Initialize, migrate and verify

On an empty volume PostgreSQL runs [the role bootstrap](../docker/01-roles.sql) once. The bootstrap administrator owns the database. The migrator can create schemas and own tables. The app receives CRUD rights on future public tables created by that migrator and sequence access. Review grants explicitly for other schemas. The app cannot create tables or read migration history. Changing environment variables alone will not rotate initialized credentials. Rotate roles and runtime configuration together.

Inspect generated SQL under `drizzle/` before applying it. For a populated database, verify a recoverable backup first. Run exactly one migration job per release. Do not start the new app if the job fails.

```bash
eduvion_rehearsal run --rm migrate
eduvion_rehearsal up -d --wait app
eduvion_rehearsal ps
curl -fsS http://127.0.0.1:3300/api/health
eduvion_rehearsal exec -T app node --input-type=module < scripts/check-production.mjs
```

The smoke check expects the current starter page, a compiled asset and `/next.svg`. Update the public asset path when replacing the starter design. It also verifies the server user and database permissions. The current migration journal has no application SQL.

### Optional pgAdmin access

Follow the [local pgAdmin instructions](../README.md#optional-local-production-simulation-in-pgadmin). Only the development pgAdmin and rehearsal PostgreSQL containers join the internal inspection network. Neither application joins it. After database recreation, re-enable the connection if needed. This helper is for the local Docker engine only.

### Local recovery drill

Only use these commands on the isolated rehearsal. The database stop deliberately produces HTTP 503. The application should recover after PostgreSQL returns. The final command stops this rehearsal and preserves its volume.

```bash
eduvion_rehearsal restart app
eduvion_rehearsal up -d --wait app
eduvion_rehearsal stop db
curl -i http://127.0.0.1:3300/api/health
eduvion_rehearsal up -d --wait --force-recreate db
eduvion_rehearsal exec -T app node --input-type=module < scripts/check-production.mjs
eduvion_rehearsal down
```

Use `eduvion_rehearsal logs --tail 50 app` for startup problems. Docker restarts an exited process. A failed readiness probe alone marks it unhealthy. Investigate the database before restarting a working application.

## Hosted Coolify configuration

Jim reported Coolify v4.7.13 installed with a read-only GitHub ED25519 deploy key on 20 December 2026. The key permits Git reads. Webhook authentication requires its own secret.

### Review before merging

A merge to `develop` can trigger a deployment. If Smart Scan still points to `/compose.yaml` and `.env.example`, keep Dev triggers disabled until the correct definition can be reviewed. If the new file is unavailable on the target branch, coordinate an approved bootstrap merge with automatic deployment paused. Confirm no deployment will be triggered first. Keep Production manual throughout.

Select a Git application with the Docker Compose build pack, repository root `/` and Compose location `/compose.coolify.yaml`. Use the standard parser with Compose 2.25 or later. Reload the definition. The single include path list merges base, production and [hosted credential overrides](../docker/coolify-runtime.yaml) in order. Two independent includes would instead define conflicting services.

| Setting | Hosted Dev | Production |
| --- | --- | --- |
| Branch | `develop` | `main` |
| Auto deploy | Deploy on push via GitHub webhook | Manual deployments only |
| APP_URL | `https://dev.eduvion-global.com` | `https://www.eduvion-global.com` |
| APP_PORT | 3001 proposed | 3000 proposed |

Check free ports before use. Set these two variables and the five below separately in each Coolify resource. Use runtime scope and keep secrets out of build arguments. Review generated variables manually, especially APP_PORT which appears only in a port mapping.

- `POSTGRES_DB` — simple identifier such as `eduvion` on each independent instance.
- `POSTGRES_USER` — bootstrap administrator such as `eduvion_bootstrap`.
- `POSTGRES_PASSWORD`, `APP_DB_PASSWORD`, `MIGRATION_DB_PASSWORD` — three independent random hex passwords per environment, safe for interpolation in URLs.

Use [.env.prod.example](../.env.prod.example) only as a key reference. Do not import local .env files, COMPOSE_PROJECT_NAME, COMPOSE_PROFILES, pgAdmin variables or a shared DATABASE_URL. Let Coolify scope resources separately. The stack assembles role-specific connection URLs using the private host `db`. Do not provision a second Coolify-managed database alongside this stack.

### Compatibility gates

Local Compose tests do not exercise Coolify's PHP parser, resource settings or the live server. Before enabling triggers, check the rendered definition privately for all of the following.

1. The services are `app`, `db` and an opt-in `migrate`. The runner and migrate build targets, PostgreSQL digest, health checks and `service_healthy` dependencies survive. No pgAdmin, development volumes or shared cross-environment networks. Verify the app resolves its own database.
2. The SQL config `docker/01-roles.sql` must be present at deployment and mounted at `/docker-entrypoint-initdb.d/01-roles.sql`. Verify repository files survive the selected build and start mode. Check the persisted volume at `/var/lib/postgresql` and record its actual scoped name. Stop if the config is missing or Coolify would replace an existing volume. Bootstrap runs only on an empty volume.
3. Coolify can inject its resource .env into each container and refill blank keys. The override uses the non-secret literal `unused-in-this-service` for all three raw password fields in app and migrate. Confirm no extra credentials, including any Smart Scan DATABASE_URL, leak through. Check variable names and roles without dumping secrets. The database needs the three passwords for initialization.
4. Keep the tools profile inactive during automatic startup. Migrations require one separately approved run of the migrate service from the reviewed checkout with the same project, environment and network. The runtime lacks Drizzle Kit. A webhook does not apply migrations. For a schema-dependent release, pause automatic deployment before merging and coordinate backups, a compatible migration and the app rollout. Verify the job can be run in the chosen Coolify workflow before accepting schema changes.
5. Verify only `127.0.0.1:APP_PORT:3000` is published and no database port is published. Keep Dev access restricted. Preserve the Coming Soon site until cutover approval.

### Webhook and proxy policy

Keep host Nginx, wildcard TLS and Coolify Custom (None) proxy mode. The dashboard stays private over an SSH tunnel. Do not expose the dashboard, its port, a wildcard webhook prefix or the management API. No server changes are included here.

For the deploy-key integration, confirm the exact URL in Coolify's GitHub webhook settings. The v4.7.13 manual webhook handler uses `POST /webhooks/source/github/events/manual`. Only this exact route may be forwarded through Nginx over HTTPS under separate approval. Preserve the raw body and GitHub headers. Configure push events only, JSON, TLS verification and a dedicated shared secret in GitHub and the Dev resource. Coolify verifies X-Hub-Signature-256. Never use the deploy key as the secret. A ping response alone does not validate signatures. Require evidence that an invalid signature queues nothing, a signed develop push selects the expected revision and main stays manual. Keep pull request previews disabled.

### Release and recovery

Record the previous working image and approved source revision. Verify disk capacity, certificate renewal and SSH access. Before migrations take an encrypted off-host database dump, back up uploads and verify an isolated restore. After an authorized deployment check the private binding, health, assets, affected workflows and existing public site. If verification fails, pause Dev triggers and keep existing routing or restore a compatible image. Otherwise pause writes and review a forward fix or approved restore. Never remove persistent volumes to resolve a startup failure.

References for [Compose includes](https://docs.docker.com/reference/compose-file/include/), [Coolify Compose](https://coolify.io/docs/applications/build-packs/docker-compose), [v4.7.13 flattening](https://github.com/coollabsio/coolify/blob/v4.7.13/app/Services/ComposeIncludeFlattener.php), [environment injection](https://github.com/coollabsio/coolify/blob/v4.7.13/app/Jobs/ApplicationDeploymentJob.php), [parser](https://github.com/coollabsio/coolify/blob/v4.7.13/bootstrap/helpers/parsers.php) and [GitHub verification](https://github.com/coollabsio/coolify/blob/v4.7.13/app/Http/Controllers/Webhook/Github.php).
