// Run inside the standalone container with: node --input-type=module < scripts/check-production.mjs
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { Client } from "pg";

assert.notEqual(process.getuid(), 0);
for (const name of ["POSTGRES_PASSWORD", "APP_DB_PASSWORD", "MIGRATION_DB_PASSWORD"]) {
  assert.ok(!process.env[name] || process.env[name] === "unused-in-this-service", `Unexpected environment variable: ${name}`);
}
for (const file of [".env", ".env.production", "drizzle.config.ts", "node_modules/drizzle-kit"]) {
  assert.ok(!existsSync(file), `Unexpected runtime file: ${file}`);
}

async function get(path) {
  const response = await fetch(new URL(path, "http://127.0.0.1:3000"), {
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200, path);
  return response;
}

const health = await get("/api/health");
assert.match(health.headers.get("cache-control") ?? "", /no-store/);
assert.deepEqual(await health.json(), { status: "healthy" });
const html = await (await get("/")).text();
const asset = html.match(/(?:src|href)="(\/_next\/static\/[^"]+)"/);
assert.ok(asset, "Missing static asset reference");
await get(asset[1]);
await get("/next.svg");

const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  const { rows } = await client.query(`
    SELECT current_user, rolsuper, has_schema_privilege('public','CREATE') AS ddl,
           has_schema_privilege('drizzle','USAGE') AS migration_access
    FROM pg_roles WHERE rolname = current_user
  `);
  assert.deepEqual(rows, [{
    current_user: "eduvion_app", rolsuper: false, ddl: false, migration_access: false,
  }]);
} finally {
  await client.end();
}
console.log("Standalone app, assets, health and runtime role verified.");
