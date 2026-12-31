import "server-only";
import type { AuthActor } from "@/modules/users/authorization";
import { UnauthorizedError } from "@/shared/errors";
import { authenticateAccessToken } from "./service";
import { parseBearerToken } from "./tokens";

export async function requireAuth(request: Request): Promise<AuthActor> {
  const token = parseBearerToken(request.headers.get("authorization"));
  if (!token) {
    throw new UnauthorizedError("Missing Bearer access token.", "missing_token");
  }
  return authenticateAccessToken(token);
}
