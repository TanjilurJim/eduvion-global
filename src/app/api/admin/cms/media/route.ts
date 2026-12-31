import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { listMedia, uploadMedia } from "@/modules/cms/service";
import { BadRequestError } from "@/shared/errors";
import { handleRouteError, jsonNoStore } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const data = await listMedia(actor);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuth(request);
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new BadRequestError(
        "Upload must be sent as multipart/form-data. Please retry with a valid image file.",
      );
    }
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new BadRequestError("Attach an image file under the 'file' field.");
    }
    const category = String(formData.get("category") ?? "general");
    const altText = String(formData.get("altText") ?? "");
    const arrayBuffer = await file.arrayBuffer();
    const data = await uploadMedia(actor, {
      filename: file.name || "upload",
      mimeType: file.type,
      category,
      altText,
      buffer: Buffer.from(arrayBuffer),
    });
    return jsonNoStore({ data }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
