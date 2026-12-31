import { requireAuth } from "@/modules/auth/guard";
import { restoreArchive } from "@/modules/cms/service";
import { uuidSchema } from "@/modules/users/validators";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore } from "@/shared/http";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { id } = await params;
    const parsedId = uuidSchema.safeParse(id);
    if (!parsedId.success) throw new BadRequestError("Invalid archive id.");
    await restoreArchive(actor, parsedId.data);
    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
