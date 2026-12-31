import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthActor } from "@/modules/users/authorization";
import { UnauthorizedError } from "@/shared/errors";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, connection: async () => undefined };
});

const serviceMocks = vi.hoisted(() => ({
  loginWithPassword: vi.fn(),
  rotateRefreshToken: vi.fn(),
  logoutSession: vi.fn(),
  authenticateAccessToken: vi.fn(),
}));

vi.mock("@/modules/auth/service", () => serviceMocks);

import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as refreshPost } from "@/app/api/auth/refresh/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import {
  POST as startMimic,
  DELETE as stopMimic,
} from "@/app/api/auth/mimic/route";
import { GET as meGet, PATCH as patchMe } from "@/app/api/auth/me/route";

// Isolate account input validation and authorization from PostgreSQL.
const updateOwnAccount = vi.hoisted(() => vi.fn());
vi.mock("@/modules/users/service", () => ({ updateOwnAccount }));

const actor: AuthActor = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Super Admin",
  email: "admin@eduvion.test",
  isActive: true,
  tokenVersion: 1,
  sessionId: "00000000-0000-4000-8000-000000000002",
  isSuperAdmin: true,
  roles: [
    {
      id: "00000000-0000-4000-8000-000000000003",
      slug: "super_admin",
      name: "Super Admin",
      isSuperAdmin: true,
    },
  ],
  permissions: ["admin.access"],
};

describe("auth API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sets HttpOnly refresh cookie and omits refreshToken from JSON for web login", async () => {
    serviceMocks.loginWithPassword.mockResolvedValue({
      accessToken: "jwt-access",
      expiresIn: 900,
      refreshToken: "raw-refresh-token-value-1234567890",
      actor,
    });

    const req = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Type": "web",
      },
      body: JSON.stringify({
        email: "admin@eduvion.test",
        password: "Password!123",
      }),
    });

    const res = await loginPost(req);
    const body = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(200);
    expect(body.accessToken).toBe("jwt-access");
    expect(body.refreshToken).toBeUndefined();
    expect(res.headers.get("set-cookie")).toContain("eduvion_refresh=");
    expect(res.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("returns both accessToken and refreshToken in JSON for mobile login", async () => {
    serviceMocks.loginWithPassword.mockResolvedValue({
      accessToken: "jwt-access",
      expiresIn: 900,
      refreshToken: "raw-refresh-token-value-1234567890",
      actor,
    });

    const req = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Type": "mobile",
      },
      body: JSON.stringify({
        email: "admin@eduvion.test",
        password: "Password!123",
      }),
    });

    const res = await loginPost(req);
    const body = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(200);
    expect(body.accessToken).toBe("jwt-access");
    expect(body.refreshToken).toBe("raw-refresh-token-value-1234567890");
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("rejects cross-origin cookie refresh attempts", async () => {
    const req = new Request("http://localhost:3000/api/auth/refresh", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil.example",
        cookie: "eduvion_refresh=some-refresh-token-value-12345",
      },
    });

    const res = await refreshPost(req);
    expect(res.status).toBe(403);
    expect(serviceMocks.rotateRefreshToken).not.toHaveBeenCalled();
  });

  it("returns 401 from /api/auth/me when Bearer token is missing or rejected", async () => {
    const missing = await meGet(
      new Request("http://localhost:3000/api/auth/me"),
    );
    expect(missing.status).toBe(401);

    serviceMocks.authenticateAccessToken.mockRejectedValue(
      new UnauthorizedError("Session revoked"),
    );
    const revoked = await meGet(
      new Request("http://localhost:3000/api/auth/me", {
        headers: { Authorization: "Bearer expired.jwt.token" },
      }),
    );
    expect(revoked.status).toBe(401);
  });

  it("clears cookie and revokes session on logout", async () => {
    serviceMocks.logoutSession.mockResolvedValue(undefined);
    const req = new Request("http://localhost:3000/api/auth/logout", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        cookie: "eduvion_refresh=some-refresh-token-value-12345",
      },
    });

    const res = await logoutPost(req);
    expect(res.status).toBe(200);
    expect(serviceMocks.logoutSession).toHaveBeenCalledTimes(1);
    expect(res.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});

// Supply the same bearer and cookie combination as an authenticated browser.
function webRequest(method: string, data?: unknown) {
  return new Request("http://localhost:3000/api/auth/me", {
    method,
    headers: {
      authorization: "Bearer access",
      cookie: "eduvion_refresh=fixture",
      host: "localhost:3000",
      origin: "http://localhost:3000",
    },
    body: JSON.stringify(data),
  });
}

it("rejects extra account fields, short passwords and confirmation errors before updating", async () => {
  serviceMocks.authenticateAccessToken.mockResolvedValue(actor);
  for (const input of [
    { name: "Test Name", email: actor.email, roleIds: [] },
    { newPassword: "short", confirmPassword: "short" },
    { newPassword: "new-sample", confirmPassword: "different" },
    { newPassword: "old-sample", confirmPassword: "old-sample" },
  ]) {
    expect(
      (
        await patchMe(
          webRequest("PATCH", { ...input, currentPassword: "old-sample" }),
        )
      ).status,
    ).toBe(400);
  }
  expect(updateOwnAccount).not.toHaveBeenCalled();
});

it("requires Super Admin to start and an active mimic to stop", async () => {
  serviceMocks.rotateRefreshToken.mockClear();
  serviceMocks.authenticateAccessToken.mockResolvedValue({
    ...actor,
    isSuperAdmin: false,
  });
  expect(
    (await startMimic(webRequest("POST", { userId: actor.id }))).status,
  ).toBe(403);
  expect((await stopMimic(webRequest("DELETE"))).status).toBe(403);
  expect(serviceMocks.rotateRefreshToken).not.toHaveBeenCalled();
});

it("rotates both web credentials and ignores client-selected return identities", async () => {
  serviceMocks.authenticateAccessToken.mockResolvedValue({
    ...actor,
    isSuperAdmin: false,
    mimickedBy: { id: "owner", name: "Admin" },
  });
  serviceMocks.rotateRefreshToken.mockResolvedValue({
    actor,
    accessToken: "changed",
    refreshToken: "private",
    expiresIn: 900,
  });
  const res = await stopMimic(webRequest("DELETE", { userId: "unknown" }));
  expect(serviceMocks.rotateRefreshToken).toHaveBeenCalledWith({
    refreshToken: "fixture",
    clientType: "web",
    mimic: { sessionId: actor.sessionId, targetId: null },
  });
  expect(res.headers.get("set-cookie")).toContain("HttpOnly");
  expect(await res.json()).toEqual({
    user: actor,
    accessToken: "changed",
    expiresIn: 900,
  });
});
