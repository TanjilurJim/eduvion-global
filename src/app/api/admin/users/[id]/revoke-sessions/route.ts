import { requireAuth } from "@/modules/auth/guard";
import { revokeAllUserSessions } from "@/modules/auth/service";
import { requirePermission } from "@/modules/users/authorization";
import { PERMISSIONS } from "@/modules/users/constants";
import { uuidSchema } from "@/modules/users/validators";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore } from "@/shared/http";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    requirePermission(actor, PERMISSIONS.usersUpdate);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid user id.");
    await revokeAllUserSessions(parsedId.data);
    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
