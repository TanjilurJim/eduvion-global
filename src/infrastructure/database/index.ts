import { sql } from "drizzle-orm";
import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

function createDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required");

  const pool = new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
  });
  pool.on("error", () => console.error("Idle PostgreSQL connection failed"));
  return drizzle({ client: pool });
}

// Reuse connections across Next.js development reloads.
const runtime = globalThis as typeof globalThis & {
  eduvionDatabase?: ReturnType<typeof createDatabase>;
};

export function getDatabase() {
  return (runtime.eduvionDatabase ??= createDatabase());
}

export async function checkDatabase() {
  const { rows } = await getDatabase().execute(sql`select 1 as ok`);
  if (rows[0]?.ok !== 1) throw new Error("Unexpected database check result");
}
