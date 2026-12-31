import { requireAuth } from "@/modules/auth/guard";
import { deleteUser, updateUser } from "@/modules/users/service";
import { updateUserSchema, uuidSchema } from "@/modules/users/validators";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid user id.");
    const input = await parseJsonBody(request, updateUserSchema);
    const data = await updateUser(actor, parsedId.data, input);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid user id.");
    await deleteUser(actor, parsedId.data);
    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
