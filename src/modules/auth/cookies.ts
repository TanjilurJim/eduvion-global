import { NextResponse } from "next/server";
import { REFRESH_TOKEN_TTL_SECONDS } from "./tokens";

export const REFRESH_COOKIE_NAME = "eduvion_refresh";

function shouldUseSecureCookie(): boolean {
  if (process.env.AUTH_COOKIE_SECURE === "true") return true;
  if (process.env.AUTH_COOKIE_SECURE === "false") return false;
  return process.env.NODE_ENV === "production";
}

export function attachRefreshCookie(
  response: NextResponse,
  refreshToken: string,
): void {
  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/api/auth",
    maxAge: REFRESH_TOKEN_TTL_SECONDS,
  });
}

export function clearRefreshCookie(response: NextResponse): void {
  response.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 0,
  });
}

export function readRefreshCookie(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [rawName, ...rawValue] = part.trim().split("=");
    if (rawName === REFRESH_COOKIE_NAME && rawValue.length > 0) {
      return decodeURIComponent(rawValue.join("="));
    }
  }
  return null;
}

/**
 * Basic CSRF check for cookie-authenticated endpoints (/refresh and /logout).
 * Allows non-browser requests without an Origin header (e.g. mobile apps).
 */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host && originUrl.host === host) return true;

  const appUrl = process.env.APP_URL;
  if (appUrl) {
    try {
      if (originUrl.origin === new URL(appUrl).origin) return true;
    } catch {
      // Ignore invalid APP_URL
    }
  }

  return false;
}
