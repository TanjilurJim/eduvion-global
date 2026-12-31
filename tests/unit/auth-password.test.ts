import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/modules/auth/password";

describe("password hashing", () => {
  it("hashes passwords with unique random salts and verifies matches", async () => {
    const hashA = await hashPassword("StrongPass!123");
    const hashB = await hashPassword("StrongPass!123");

    expect(hashA).toMatch(/^scrypt\$16384\$8\$1\$/);
    expect(hashA).not.toBe(hashB);
    expect(await verifyPassword("StrongPass!123", hashA)).toBe(true);
    expect(await verifyPassword("StrongPass!123", hashB)).toBe(true);
  });

  it("rejects incorrect passwords and malformed hashes", async () => {
    const hash = await hashPassword("CorrectHorseBattery");

    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
    expect(await verifyPassword("CorrectHorseBattery", "not-a-valid-hash")).toBe(false);
    expect(await verifyPassword("CorrectHorseBattery", "scrypt$16384$8$1$$")).toBe(false);
  });
});
