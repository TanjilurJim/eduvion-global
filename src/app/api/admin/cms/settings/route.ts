import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { listSettings } from "@/modules/cms/service";
import { handleRouteError, jsonNoStore } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const data = await listSettings(actor);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}
