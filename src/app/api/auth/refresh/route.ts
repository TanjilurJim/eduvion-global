import {
  attachRefreshCookie,
  clearRefreshCookie,
  isAllowedOrigin,
  readRefreshCookie,
} from "@/modules/auth/cookies";
import { rotateRefreshToken } from "@/modules/auth/service";
import { refreshBodySchema, resolveClientType } from "@/modules/auth/validators";
import { ForbiddenError, UnauthorizedError } from "@/shared/errors";
import { handleRouteError, jsonNoStore } from "@/shared/http";

export async function POST(request: Request) {
  try {
    const clientType = resolveClientType(request);
    const cookieToken = readRefreshCookie(request);

    if (cookieToken && !isAllowedOrigin(request)) {
      throw new ForbiddenError("Cross-origin refresh request denied.", "invalid_origin");
    }

    let bodyToken: string | undefined;
    const contentLength = request.headers.get("content-length");
    if (contentLength !== "0") {
      try {
        const raw = await request.json();
        const parsed = refreshBodySchema.safeParse(raw);
        if (parsed.success) bodyToken = parsed.data.refreshToken;
      } catch {
        // Empty or non-JSON body is allowed when using the HttpOnly refresh cookie.
      }
    }

    const refreshToken = bodyToken ?? cookieToken;
    if (!refreshToken) {
      throw new UnauthorizedError("Missing refresh token.", "missing_refresh_token");
    }

    const session = await rotateRefreshToken({
      refreshToken,
      clientType,
      deviceLabel: request.headers.get("user-agent")?.slice(0, 160),
    });

    if (clientType === "mobile" || (bodyToken && !cookieToken)) {
      return jsonNoStore({
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        expiresIn: session.expiresIn,
        tokenType: "Bearer",
        user: session.actor,
      });
    }

    const response = jsonNoStore({
      accessToken: session.accessToken,
      expiresIn: session.expiresIn,
      tokenType: "Bearer",
      user: session.actor,
    });
    attachRefreshCookie(response, session.refreshToken);
    return response;
  } catch (error) {
    const response = handleRouteError(error);
    if (response.status === 401) {
      clearRefreshCookie(response);
    }
    return response;
  }
}
