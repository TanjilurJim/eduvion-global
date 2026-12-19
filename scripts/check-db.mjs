import { checkDatabase, getDatabase } from "../src/infrastructure/database/index.ts";

const db = getDatabase();
try {
  await checkDatabase();
  console.log("Drizzle connected to PostgreSQL.");
} catch {
  console.error("Database check failed. Check DATABASE_URL and database readiness.");
  process.exitCode = 1;
} finally {
  await db.$client.end();
}
