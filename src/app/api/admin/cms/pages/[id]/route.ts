import { requireAuth } from "@/modules/auth/guard";
import { deletePage, updatePage } from "@/modules/cms/service";
import { updatePageSchema } from "@/modules/cms/validators";
import { uuidSchema } from "@/modules/users/validators";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid page id.");
    const input = await parseJsonBody(request, updatePageSchema);
    const data = await updatePage(actor, parsedId.data, input);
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
    if (!parsedId.success) throw new BadRequestError("Invalid page id.");
    await deletePage(actor, parsedId.data);
    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
