import { describe, expect, it } from "vitest";
import {
  hasAnyPermission,
  hasPermission,
  requirePermission,
  requireSuperAdmin,
  type AuthActor,
} from "@/modules/users/authorization";
import { ForbiddenError } from "@/shared/errors";

function makeActor(overrides: Partial<AuthActor> = {}): AuthActor {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Test User",
    email: "test@example.com",
    isActive: true,
    tokenVersion: 1,
    sessionId: "00000000-0000-4000-8000-000000000002",
    isSuperAdmin: false,
    roles: [],
    permissions: [],
    ...overrides,
  };
}

describe("RBAC authorization", () => {
  it("grants Super Admin automatic access to existing and future permissions", () => {
    const superAdmin = makeActor({ isSuperAdmin: true, permissions: [] });

    expect(hasPermission(superAdmin, "users.delete")).toBe(true);
    expect(hasPermission(superAdmin, "future_module.export_everything")).toBe(true);
    expect(hasAnyPermission(superAdmin, ["crm.read", "chat.send"])).toBe(true);
    expect(() => requireSuperAdmin(superAdmin)).not.toThrow();
    expect(() => requirePermission(superAdmin, "billing.refund")).not.toThrow();
  });

  it("denies inactive users even if they hold the Super Admin flag", () => {
    const disabledAdmin = makeActor({ isSuperAdmin: true, isActive: false });

    expect(hasPermission(disabledAdmin, "users.read")).toBe(false);
    expect(() => requireSuperAdmin(disabledAdmin)).toThrow(ForbiddenError);
  });

  it("enforces explicit permissions for non-super-admin roles", () => {
    const employee = makeActor({
      permissions: ["admin.access", "users.read"],
    });

    expect(hasPermission(employee, "admin.access")).toBe(true);
    expect(hasPermission(employee, "users.read")).toBe(true);
    expect(hasPermission(employee, "roles.manage")).toBe(false);
    expect(() => requirePermission(employee, "roles.manage")).toThrow(ForbiddenError);
    expect(() => requireSuperAdmin(employee)).toThrow(ForbiddenError);
  });
});
