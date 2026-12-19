import { sql } from "drizzle-orm";
import { getDatabase } from "../src/infrastructure/database/index.ts";

const db = getDatabase();
try {
  const { rows } = await db.execute(sql`select 1 as ok`);
  if (rows[0]?.ok !== 1) throw new Error("Unexpected result");
  console.log("Drizzle connected to PostgreSQL.");
} catch {
  console.error("Database check failed. Check DATABASE_URL and database readiness.");
  process.exitCode = 1;
} finally {
  await db.$client.end();
}
