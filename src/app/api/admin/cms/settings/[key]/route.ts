import { requireAuth } from "@/modules/auth/guard";
import { updateSetting } from "@/modules/cms/service";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore } from "@/shared/http";

type Params = { params: Promise<{ key: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const actor = await requireAuth(request);
    const { key } = await params;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new BadRequestError("Invalid JSON payload.");
    }
    const rawValue =
      body && typeof body === "object" && "value" in body
        ? (body as { value: unknown }).value
        : body;
    const data = await updateSetting(actor, key, rawValue);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}
