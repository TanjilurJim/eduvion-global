import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  generateRefreshToken,
  hashRefreshToken,
  parseBearerToken,
  signAccessToken,
  verifyAccessToken,
} from "@/modules/auth/tokens";

const TEST_SECRET = "test-secret-key-that-is-well-over-32-characters-long";

describe("auth tokens", () => {
  const originalSecret = process.env.AUTH_JWT_SECRET;

  beforeEach(() => {
    process.env.AUTH_JWT_SECRET = TEST_SECRET;
  });

  afterEach(() => {
    if (originalSecret === undefined) delete process.env.AUTH_JWT_SECRET;
    else process.env.AUTH_JWT_SECRET = originalSecret;
  });

  it("signs and verifies minimal access token claims", async () => {
    const { token, expiresIn } = await signAccessToken({
      sub: "user-1",
      sid: "session-1",
      tv: 3,
    });

    expect(expiresIn).toBe(900);
    const claims = await verifyAccessToken(token);
    expect(claims).toEqual({
      sub: "user-1",
      sid: "session-1",
      tv: 3,
    });
  });

  it("rejects tampered tokens and tokens signed with a different secret", async () => {
    const { token } = await signAccessToken({
      sub: "user-1",
      sid: "session-1",
      tv: 1,
    });

    expect(await verifyAccessToken(`${token}tampered`)).toBeNull();

    process.env.AUTH_JWT_SECRET = "another-completely-different-secret-over-32-chars";
    expect(await verifyAccessToken(token)).toBeNull();
  });

  it("fails fast when AUTH_JWT_SECRET is missing or too short", async () => {
    delete process.env.AUTH_JWT_SECRET;
    await expect(
      signAccessToken({ sub: "u", sid: "s", tv: 1 }),
    ).rejects.toThrow("AUTH_JWT_SECRET");

    process.env.AUTH_JWT_SECRET = "too-short";
    await expect(
      signAccessToken({ sub: "u", sid: "s", tv: 1 }),
    ).rejects.toThrow("AUTH_JWT_SECRET");
  });

  it("generates unique opaque refresh tokens and hashes them deterministically", () => {
    const a = generateRefreshToken();
    const b = generateRefreshToken();
    expect(a).not.toBe(b);
    expect(hashRefreshToken(a)).toHaveLength(64);
    expect(hashRefreshToken(a)).toBe(hashRefreshToken(a));
    expect(hashRefreshToken(a)).not.toBe(a);
  });

  it("parses Bearer tokens strictly", () => {
    expect(parseBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
    expect(parseBearerToken("bearer token123")).toBe("token123");
    expect(parseBearerToken("Basic abc")).toBeNull();
    expect(parseBearerToken("Bearer")).toBeNull();
    expect(parseBearerToken(null)).toBeNull();
  });
});
