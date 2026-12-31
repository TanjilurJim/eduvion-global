import { connection } from "next/server";
import { requireAuth } from "@/modules/auth/guard";
import { clearRefreshCookie } from "@/modules/auth/cookies";
import { updateOwnAccount } from "@/modules/users/service";
import { accountSchema } from "@/modules/users/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function GET(request: Request) {
  await connection();
  try {
    const actor = await requireAuth(request);
    return jsonNoStore({ user: actor });
  } catch (error) {
    return handleRouteError(error);
  }
}

// Derive the account from the bearer token so every signed-in user can safely edit their own details.
export async function PATCH(request: Request) {
  try {
    const actor = await requireAuth(request);
    const input = await parseJsonBody(request, accountSchema);
    const profile = await updateOwnAccount(actor, input);
    const response = jsonNoStore({ profile });
    if ("newPassword" in input) clearRefreshCookie(response);
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
