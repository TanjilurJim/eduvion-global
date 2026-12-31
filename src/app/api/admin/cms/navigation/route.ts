import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { createNavItem, listNavigation } from "@/modules/cms/service";
import { createNavItemSchema } from "@/modules/cms/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const url = new URL(request.url);
    const location = url.searchParams.get("location") === "footer" ? "footer" : "header";
    const data = await listNavigation(actor, location);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, createNavItemSchema);
    const data = await createNavItem(actor, input);
    return jsonNoStore({ data }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
