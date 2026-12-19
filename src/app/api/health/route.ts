import { connection } from "next/server";
import { checkDatabase } from "@/infrastructure/database";

export async function GET() {
  // Defer the probe until a request arrives, including with Cache Components.
  await connection();
  const headers = { "Cache-Control": "no-store" };

  try {
    await checkDatabase();
    return Response.json({ status: "healthy" }, { headers });
  } catch {
    console.error("Readiness check failed: database unavailable");
    return Response.json({ status: "unhealthy" }, { status: 503, headers });
  }
}
