import { z } from "zod";
import {
  attachRefreshCookie,
  isAllowedOrigin,
  readRefreshCookie,
} from "@/modules/auth/cookies";
import { requireAuth } from "@/modules/auth/guard";
import { rotateRefreshToken } from "@/modules/auth/service";
import { requireSuperAdmin } from "@/modules/users/authorization";
import { uuidSchema } from "@/modules/users/validators";
import { ForbiddenError } from "@/shared/errors";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

// Require both web credentials on each switch. The server alone determines who can be restored.
async function switchAccount(request: Request, start: boolean) {
  try {
    const refreshToken = readRefreshCookie(request);
    if (!refreshToken || !isAllowedOrigin(request)) {
      throw new ForbiddenError("A valid web session is required.");
    }
    const actor = await requireAuth(request);
    if (start) requireSuperAdmin(actor);
    else if (!actor.mimickedBy)
      throw new ForbiddenError("No mimic session is active.");
    const targetId = start
      ? (await parseJsonBody(request, z.strictObject({ userId: uuidSchema })))
          .userId
      : null;
    const session = await rotateRefreshToken({
      refreshToken,
      clientType: "web",
      mimic: { sessionId: actor.sessionId, targetId },
    });
    const response = jsonNoStore({
      accessToken: session.accessToken,
      expiresIn: session.expiresIn,
      user: session.actor,
    });
    attachRefreshCookie(response, session.refreshToken);
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}

// Start a new mimic session without signing in as the selected user.
export function POST(request: Request) {
  return switchAccount(request, true);
}

// Only the stored session owner can be restored, regardless of request data.
export function DELETE(request: Request) {
  return switchAccount(request, false);
}
