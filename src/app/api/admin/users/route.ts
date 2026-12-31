import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { createUser, listUsers } from "@/modules/users/service";
import { createUserSchema } from "@/modules/users/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const data = await listUsers(actor);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, createUserSchema);
    const data = await createUser(actor, input);
    return jsonNoStore({ data }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
