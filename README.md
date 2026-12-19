# Eduvion Global

## Local development

Install Docker Engine with Compose and the VS Code Dev Containers extension. Run the following from the project root in Ubuntu. If you already have a configured `.env`, skip the copy.

```bash
cp -n .env.example .env
chmod 600 .env
```

Set a unique local `POSTGRES_PASSWORD` (generate one with `openssl rand -hex 32`) and add this line in place of the blank URL in `.env`. Keep credentials local. PostgreSQL initializes its credentials only when the data volume is empty.

```dotenv
DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
```

### VS Code

Open the project folder, press Ctrl+Shift+P and select **Dev Containers: Reopen in Container**. VS Code attaches to the Compose app in `/app`. Compose starts PostgreSQL and keeps the workspace running. In the integrated terminal, run `npm run dev` to start Next.js. Open [localhost:3000](http://localhost:3000). Save a change to `src/app/page.tsx` to test hot reload. Press Ctrl+C in that terminal to stop Next.js while keeping PostgreSQL and the workspace running.

Run `npm run lint` or `git status` in the attached terminal. Use **Dev Containers: Rebuild Container** after changing the Dockerfile. Dependencies and Next.js caches have separate volumes. If the lockfile changes, run `npm ci` in the container and restart Next.js with `npm run dev`. Closing the Dev Container stops the stack.

### Ubuntu terminal alternative

Use the same stack without the editor. Run each command as needed.

```bash
docker compose -f compose.yaml -f compose.dev.yaml config --quiet
docker compose -f compose.yaml -f compose.dev.yaml up -d --build
docker compose -f compose.yaml -f compose.dev.yaml ps
docker compose -f compose.yaml -f compose.dev.yaml exec app npm run dev
docker compose -f compose.yaml -f compose.dev.yaml down
```

The app binds to loopback. PostgreSQL is available inside Compose at `db:5432`. Keep the same project name to reuse local data. Adding `-v` to `down` deletes the database volume.

See [branch and release conventions](BRANCH_STRATEGY.md) for the separate hosted environments.
