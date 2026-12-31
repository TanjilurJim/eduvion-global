import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { createHeroSlide, listHeroSlides } from "@/modules/cms/service";
import { createHeroSlideSchema } from "@/modules/cms/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const data = await listHeroSlides(actor);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, createHeroSlideSchema);
    const data = await createHeroSlide(actor, input);
    return jsonNoStore({ data }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
