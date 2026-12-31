import { describe, expect, it } from "vitest";
import { loginSchema } from "@/modules/auth/validators";
import {
  createPermissionSchema,
  createRoleSchema,
  createUserSchema,
} from "@/modules/users/validators";

describe("auth and RBAC validators", () => {
  it("normalizes email on login", () => {
    const result = loginSchema.safeParse({
      email: "  Admin@Eduvion.test ",
      password: "secret",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("admin@eduvion.test");
    }
  });

  it("rejects short passwords when creating users", () => {
    const result = createUserSchema.safeParse({
      name: "Alice",
      email: "alice@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("enforces slug and permission key formats", () => {
    expect(
      createRoleSchema.safeParse({
        name: "Content Editor",
        slug: "content_editor",
      }).success,
    ).toBe(true);

    expect(
      createRoleSchema.safeParse({
        name: "Bad Role",
        slug: "Bad Role!",
      }).success,
    ).toBe(false);

    expect(
      createPermissionSchema.safeParse({
        key: "cms.publish",
        module: "cms",
      }).success,
    ).toBe(true);

    expect(
      createPermissionSchema.safeParse({
        key: "INVALID",
        module: "cms",
      }).success,
    ).toBe(false);
  });
});
