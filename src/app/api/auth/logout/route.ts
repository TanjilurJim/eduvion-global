import {
  clearRefreshCookie,
  isAllowedOrigin,
  readRefreshCookie,
} from "@/modules/auth/cookies";
import { logoutSession } from "@/modules/auth/service";
import { parseBearerToken, verifyAccessToken } from "@/modules/auth/tokens";
import { refreshBodySchema } from "@/modules/auth/validators";
import { ForbiddenError } from "@/shared/errors";
import { handleRouteError, jsonNoStore } from "@/shared/http";

export async function POST(request: Request) {
  try {
    const cookieToken = readRefreshCookie(request);
    if (cookieToken && !isAllowedOrigin(request)) {
      throw new ForbiddenError("Cross-origin logout request denied.", "invalid_origin");
    }

    let bodyToken: string | undefined;
    try {
      const raw = await request.json();
      const parsed = refreshBodySchema.safeParse(raw);
      if (parsed.success) bodyToken = parsed.data.refreshToken;
    } catch {
      // Optional body when logging out via cookie or Bearer header.
    }

    const bearer = parseBearerToken(request.headers.get("authorization"));
    const claims = bearer ? await verifyAccessToken(bearer) : null;

    await logoutSession({
      refreshToken: bodyToken ?? cookieToken,
      sessionId: claims?.sid ?? null,
    });

    const response = jsonNoStore({ ok: true });
    clearRefreshCookie(response);
    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
