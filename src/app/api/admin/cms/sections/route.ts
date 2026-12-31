import { z } from "zod";
import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { createSection, listSections, movePageSection } from "@/modules/cms/service";
import { createSectionSchema } from "@/modules/cms/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    const data = await listSections(actor);
    return jsonNoStore({ data });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, createSectionSchema);
    const data = await createSection(actor, input);
    return jsonNoStore({ data }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

// Require the current sequence so old tabs cannot replace newer layouts.
export async function PATCH(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, z.object({
      pageKey: createSectionSchema.shape.pageKey,
      ids: z.array(z.string().uuid()).min(2).max(1000),
      index: z.number().int().nonnegative(),
      // Accept a single bounded drag distance as well as one-step keyboard moves.
      direction: z.number().int().min(-999).max(999).refine(value => value !== 0),
    }));
    await movePageSection(actor, input);
    return jsonNoStore({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
