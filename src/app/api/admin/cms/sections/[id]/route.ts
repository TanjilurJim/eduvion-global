import { requireAuth } from "@/modules/auth/guard";
import { updateSection } from "@/modules/cms/service";
import { updateSectionSchema } from "@/modules/cms/validators";
import { uuidSchema } from "@/modules/users/validators";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid section id.");
    const input = await parseJsonBody(request, updateSectionSchema);
    const data = await updateSection(actor, parsedId.data, input);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}
