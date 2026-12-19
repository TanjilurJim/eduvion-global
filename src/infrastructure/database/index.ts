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
