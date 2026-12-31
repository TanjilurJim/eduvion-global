import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { listArchives } from "@/modules/cms/service";
import { handleRouteError, jsonNoStore } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const url = new URL(request.url);
    const entityType = url.searchParams.get("entityType") || undefined;
    const data = await listArchives(actor, entityType);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}
