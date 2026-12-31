import { requireAuth } from "@/modules/auth/guard";
import { deleteNavItem, updateNavItem } from "@/modules/cms/service";
import { updateNavItemSchema } from "@/modules/cms/validators";
import { uuidSchema } from "@/modules/users/validators";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid navigation item id.");
    const input = await parseJsonBody(request, updateNavItemSchema);
    const data = await updateNavItem(actor, parsedId.data, input);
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
    if (!parsedId.success) throw new BadRequestError("Invalid navigation item id.");
    await deleteNavItem(actor, parsedId.data);
    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
