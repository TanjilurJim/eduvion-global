import { attachRefreshCookie } from "@/modules/auth/cookies";
import { loginWithPassword } from "@/modules/auth/service";
import { loginSchema, resolveClientType } from "@/modules/auth/validators";
import { handleRouteError, jsonNoStore, parseJsonBody } from "@/shared/http";

export async function POST(request: Request) {
  try {
    const input = await parseJsonBody(request, loginSchema);
    const clientType = resolveClientType(request);
    const session = await loginWithPassword({
      email: input.email,
      password: input.password,
      clientType,
      deviceLabel: input.deviceLabel ?? request.headers.get("user-agent")?.slice(0, 160),
    });

    if (clientType === "mobile") {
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
    return handleRouteError(error);
  }
}
