import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { createPermission, listPermissions } from "@/modules/users/service";
import { createPermissionSchema } from "@/modules/users/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const data = await listPermissions(actor);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, createPermissionSchema);
    const data = await createPermission(actor, input);
    return jsonNoStore({ data }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
