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

## Hosted release gates

1. After local review and merge into develop, recheck the VPS, SSH access, disk capacity, certificate renewal and host Nginx. Keep the Coming Soon site intact. Confirm Coolify can coexist with the existing proxy before installation.
2. Use manual builds from `develop` for restricted Dev and `main` for Production. Separate project names, databases, volumes, passwords, URLs and loopback ports. Keep PostgreSQL private. The Compose file assumes a service named `db`. For a separately managed Coolify database, provision equivalent roles first and supply the correct private database URLs to the runner and migration job separately. The Dockerfile alone does not provision a database.
3. Record the candidate source and previous working image digest. Take an encrypted off-host PostgreSQL dump and back up uploads. Verify restoration in isolation. Review SQL compatibility with both versions, run migrations separately and check readiness, assets and affected workflows before changing routing.
4. If verification fails, keep existing routing or restore the previous verified image if the schema is compatible. Otherwise pause writes and review a forward fix or an approved restore with the owner. Never blindly reverse schema changes or remove persistent volumes.
