import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { getDatabase } from "@/infrastructure/database";
import type { AccountInput } from "./validators";
import { hashPassword, verifyPassword } from "@/modules/auth/password";
import { refreshTokens } from "@/modules/auth/schema";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  getPostgresErrorCode,
  NotFoundError,
} from "@/shared/errors";
import {
  requirePermission,
  type ActorRoleSummary,
  type AuthActor,
} from "./authorization";
import { PERMISSIONS } from "./constants";
import type { PermissionDTO, RoleDTO, SafeUserDTO } from "./repository";
import {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "./schema";

async function validateRoleIds(roleIds: string[]) {
  if (roleIds.length === 0) return [];
  const db = getDatabase();
  const uniqueIds = Array.from(new Set(roleIds));
  const found = await db
    .select({
      id: roles.id,
      slug: roles.slug,
      name: roles.name,
      isSuperAdmin: roles.isSuperAdmin,
    })
    .from(roles)
    .where(inArray(roles.id, uniqueIds));
  if (found.length !== uniqueIds.length) {
    throw new BadRequestError("One or more selected roles do not exist.");
  }
  return found;
}

async function validatePermissionIds(permissionIds: string[]) {
  if (permissionIds.length === 0) return [];
  const db = getDatabase();
  const uniqueIds = Array.from(new Set(permissionIds));
  const found = await db
    .select({ id: permissions.id })
    .from(permissions)
    .where(inArray(permissions.id, uniqueIds));
  if (found.length !== uniqueIds.length) {
    throw new BadRequestError("One or more selected permissions do not exist.");
  }
  return uniqueIds;
}

export async function listUsers(actor: AuthActor): Promise<SafeUserDTO[]> {
  requirePermission(actor, PERMISSIONS.usersRead);
  const db = getDatabase();

  const userRows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      isActive: users.isActive,
      addedById: users.addedById,
      addedByName: users.addedByName,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .orderBy(asc(users.createdAt));

  if (userRows.length === 0) return [];

  const mappings = await db
    .select({
      userId: userRoles.userId,
      id: roles.id,
      slug: roles.slug,
      name: roles.name,
      isSuperAdmin: roles.isSuperAdmin,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id));

  const rolesByUser = new Map<string, ActorRoleSummary[]>();
  for (const row of mappings) {
    const list = rolesByUser.get(row.userId) ?? [];
    list.push({
      id: row.id,
      slug: row.slug,
      name: row.name,
      isSuperAdmin: row.isSuperAdmin,
    });
    rolesByUser.set(row.userId, list);
  }

  return userRows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    isActive: u.isActive,
    addedById: u.addedById,
    addedByName: u.addedByName,
    lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
    roles: rolesByUser.get(u.id) ?? [],
  }));
}

export async function createUser(
  actor: AuthActor,
  input: {
    name: string;
    email: string;
    password: string;
    isActive: boolean;
    roleIds: string[];
  },
): Promise<SafeUserDTO> {
  requirePermission(actor, PERMISSIONS.usersCreate);
  const selectedRoles = await validateRoleIds(input.roleIds);

  if (selectedRoles.some((r) => r.isSuperAdmin) && !actor.isSuperAdmin) {
    throw new ForbiddenError(
      "Only a Super Admin can assign the Super Admin role.",
    );
  }

  const passwordHash = await hashPassword(input.password);
  const db = getDatabase();

  try {
    const created = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(users)
        .values({
          // Use the authenticated operator so a request cannot forge its creator.
          addedById: actor.mimickedBy?.id ?? actor.id,
          addedByName: actor.mimickedBy?.name ?? actor.name,
          name: input.name,
          email: input.email.toLowerCase(),
          passwordHash,
          isActive: input.isActive,
        })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          addedById: users.addedById,
          addedByName: users.addedByName,
          lastLoginAt: users.lastLoginAt,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        });

      if (selectedRoles.length > 0) {
        await tx
          .insert(userRoles)
          .values(
            selectedRoles.map((r) => ({ userId: inserted.id, roleId: r.id })),
          );
      }

      return inserted;
    });

    return {
      ...created,
      lastLoginAt: created.lastLoginAt?.toISOString() ?? null,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
      roles: selectedRoles,
    };
  } catch (error) {
    if (getPostgresErrorCode(error) === "23505") {
      throw new ConflictError("A user with this email already exists.");
    }
    throw error;
  }
}

// Verify ownership independently of management roles and revoke every session on a password change.
export async function updateOwnAccount(actor: AuthActor, input: AccountInput) {
  if (actor.mimickedBy)
    throw new ForbiddenError("Stop mimicking before editing your account.");
  const db = getDatabase();
  const [record] = await db
    .select({ hash: users.passwordHash })
    .from(users)
    .where(eq(users.id, actor.id));
  if (!record || !(await verifyPassword(input.currentPassword, record.hash))) {
    throw new BadRequestError("Current password is incorrect.");
  }

  const passwordHash =
    "newPassword" in input ? await hashPassword(input.newPassword) : undefined;
  try {
    return await db.transaction(async (tx) => {
      // Reject stale submissions if another request changed the credentials during verification.
      const [profile] = await tx
        .update(users)
        .set({
          ...("name" in input ? { name: input.name, email: input.email } : {}),
          passwordHash,
          tokenVersion: passwordHash
            ? sql`${users.tokenVersion} + 1`
            : undefined,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(users.id, actor.id),
            eq(users.isActive, true),
            eq(users.tokenVersion, actor.tokenVersion),
            eq(users.passwordHash, record.hash),
          ),
        )
        .returning({ name: users.name, email: users.email });
      if (!profile)
        throw new ConflictError("Your account changed. Please sign in again.");
      if (passwordHash) {
        await tx
          .update(refreshTokens)
          .set({ revokedAt: new Date() })
          .where(eq(refreshTokens.userId, actor.id));
      }
      return profile;
    });
  } catch (error) {
    if (getPostgresErrorCode(error) === "23505") {
      throw new ConflictError("A user with this email already exists.");
    }
    throw error;
  }
}

export async function updateUser(
  actor: AuthActor,
  userId: string,
  input: {
    name?: string;
    email?: string;
    password?: string;
    isActive?: boolean;
    roleIds?: string[];
  },
): Promise<SafeUserDTO> {
  requirePermission(actor, PERMISSIONS.usersUpdate);
  const db = getDatabase();

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!existing) throw new NotFoundError("User not found.");

  const existingRoles = await db
    .select({
      id: roles.id,
      slug: roles.slug,
      name: roles.name,
      isSuperAdmin: roles.isSuperAdmin,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, userId));

  const targetIsSuperAdmin = existingRoles.some((r) => r.isSuperAdmin);
  if (targetIsSuperAdmin && !actor.isSuperAdmin) {
    throw new ForbiddenError(
      "Only a Super Admin can modify a Super Admin account.",
    );
  }

  // Keep administrative resets separate from verified changes to one's own credentials.
  if (
    actor.id === userId &&
    (input.password || (input.email && input.email !== existing.email))
  ) {
    throw new BadRequestError(
      "Use your profile menu to change your email or password.",
    );
  }
  if (actor.id === userId && input.isActive === false) {
    throw new BadRequestError("You cannot deactivate your own account.");
  }

  const nextRoles =
    input.roleIds !== undefined
      ? await validateRoleIds(input.roleIds)
      : existingRoles;

  if (
    input.roleIds !== undefined &&
    !actor.isSuperAdmin &&
    nextRoles.some((r) => r.isSuperAdmin)
  ) {
    throw new ForbiddenError(
      "Only a Super Admin can assign the Super Admin role.",
    );
  }

  const shouldBumpVersion = Boolean(input.password) || input.isActive === false;
  const passwordHash = input.password
    ? await hashPassword(input.password)
    : undefined;

  try {
    const updated = await db.transaction(async (tx) => {
      const [row] = await tx
        .update(users)
        .set({
          name: input.name ?? existing.name,
          email: input.email?.toLowerCase(),
          // Omit unchanged credentials so concurrent password updates cannot be undone.
          passwordHash,
          isActive: input.isActive ?? existing.isActive,
          tokenVersion: shouldBumpVersion
            ? sql`${users.tokenVersion} + 1`
            : undefined,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          isActive: users.isActive,
          addedById: users.addedById,
          addedByName: users.addedByName,
          lastLoginAt: users.lastLoginAt,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        });

      if (shouldBumpVersion) {
        await tx
          .update(refreshTokens)
          .set({ revokedAt: new Date() })
          .where(eq(refreshTokens.userId, userId));
      }

      if (input.roleIds !== undefined) {
        await tx.delete(userRoles).where(eq(userRoles.userId, userId));
        if (nextRoles.length > 0) {
          await tx
            .insert(userRoles)
            .values(nextRoles.map((r) => ({ userId, roleId: r.id })));
        }
      }

      return row;
    });

    return {
      ...updated,
      lastLoginAt: updated.lastLoginAt?.toISOString() ?? null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      roles: nextRoles,
    };
  } catch (error) {
    if (getPostgresErrorCode(error) === "23505") {
      throw new ConflictError("A user with this email already exists.");
    }
    throw error;
  }
}

export async function deleteUser(
  actor: AuthActor,
  userId: string,
): Promise<void> {
  requirePermission(actor, PERMISSIONS.usersDelete);
  if (actor.id === userId) {
    throw new BadRequestError("You cannot delete your own account.");
  }

  const db = getDatabase();
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!existing) throw new NotFoundError("User not found.");

  const targetRoles = await db
    .select({ isSuperAdmin: roles.isSuperAdmin })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, userId));

  if (targetRoles.some((r) => r.isSuperAdmin) && !actor.isSuperAdmin) {
    throw new ForbiddenError(
      "Only a Super Admin can delete a Super Admin account.",
    );
  }

  await db.delete(users).where(eq(users.id, userId));
}

export async function listRoles(actor: AuthActor): Promise<RoleDTO[]> {
  requirePermission(actor, PERMISSIONS.rolesRead);
  const db = getDatabase();

  const roleRows = await db.select().from(roles).orderBy(asc(roles.name));
  if (roleRows.length === 0) return [];

  const mappings = await db
    .select({
      roleId: rolePermissions.roleId,
      id: permissions.id,
      key: permissions.key,
      module: permissions.module,
      description: permissions.description,
    })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .orderBy(asc(permissions.module), asc(permissions.key));

  const permsByRole = new Map<string, RoleDTO["permissions"]>();
  for (const row of mappings) {
    const list = permsByRole.get(row.roleId) ?? [];
    list.push({
      id: row.id,
      key: row.key,
      module: row.module,
      description: row.description,
    });
    permsByRole.set(row.roleId, list);
  }

  return roleRows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description,
    isSystem: r.isSystem,
    isSuperAdmin: r.isSuperAdmin,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    permissions: permsByRole.get(r.id) ?? [],
  }));
}

export async function createRole(
  actor: AuthActor,
  input: {
    name: string;
    slug: string;
    description: string;
    permissionIds: string[];
  },
): Promise<RoleDTO> {
  requirePermission(actor, PERMISSIONS.rolesManage);
  const validPermissionIds = await validatePermissionIds(input.permissionIds);
  const db = getDatabase();

  try {
    const created = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(roles)
        .values({
          name: input.name,
          slug: input.slug.toLowerCase(),
          description: input.description,
          isSystem: false,
          isSuperAdmin: false,
        })
        .returning();

      if (validPermissionIds.length > 0) {
        await tx.insert(rolePermissions).values(
          validPermissionIds.map((permissionId) => ({
            roleId: inserted.id,
            permissionId,
          })),
        );
      }

      const assignedPerms =
        validPermissionIds.length > 0
          ? await tx
              .select({
                id: permissions.id,
                key: permissions.key,
                module: permissions.module,
                description: permissions.description,
              })
              .from(permissions)
              .where(inArray(permissions.id, validPermissionIds))
          : [];

      return { inserted, assignedPerms };
    });

    return {
      ...created.inserted,
      createdAt: created.inserted.createdAt.toISOString(),
      updatedAt: created.inserted.updatedAt.toISOString(),
      permissions: created.assignedPerms,
    };
  } catch (error) {
    if (getPostgresErrorCode(error) === "23505") {
      throw new ConflictError("A role with this slug already exists.");
    }
    throw error;
  }
}

export async function updateRole(
  actor: AuthActor,
  roleId: string,
  input: {
    name?: string;
    description?: string;
    permissionIds?: string[];
  },
): Promise<RoleDTO> {
  requirePermission(actor, PERMISSIONS.rolesManage);
  const db = getDatabase();

  const [existing] = await db
    .select()
    .from(roles)
    .where(eq(roles.id, roleId))
    .limit(1);
  if (!existing) throw new NotFoundError("Role not found.");

  if (existing.isSuperAdmin && !actor.isSuperAdmin) {
    throw new ForbiddenError(
      "Only a Super Admin can modify the Super Admin role.",
    );
  }

  const validPermissionIds =
    input.permissionIds !== undefined
      ? await validatePermissionIds(input.permissionIds)
      : undefined;

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(roles)
      .set({
        name: input.name ?? existing.name,
        description: input.description ?? existing.description,
        updatedAt: new Date(),
      })
      .where(eq(roles.id, roleId))
      .returning();

    if (validPermissionIds !== undefined) {
      await tx
        .delete(rolePermissions)
        .where(eq(rolePermissions.roleId, roleId));
      if (validPermissionIds.length > 0) {
        await tx.insert(rolePermissions).values(
          validPermissionIds.map((permissionId) => ({
            roleId,
            permissionId,
          })),
        );
      }
    }

    const assignedPerms = await tx
      .select({
        id: permissions.id,
        key: permissions.key,
        module: permissions.module,
        description: permissions.description,
      })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(rolePermissions.roleId, roleId))
      .orderBy(asc(permissions.module), asc(permissions.key));

    return { row, assignedPerms };
  });

  return {
    ...updated.row,
    createdAt: updated.row.createdAt.toISOString(),
    updatedAt: updated.row.updatedAt.toISOString(),
    permissions: updated.assignedPerms,
  };
}

export async function deleteRole(
  actor: AuthActor,
  roleId: string,
): Promise<void> {
  requirePermission(actor, PERMISSIONS.rolesManage);
  const db = getDatabase();

  const [existing] = await db
    .select()
    .from(roles)
    .where(eq(roles.id, roleId))
    .limit(1);
  if (!existing) throw new NotFoundError("Role not found.");

  if (existing.isSystem || existing.isSuperAdmin) {
    throw new BadRequestError("System roles cannot be deleted.");
  }

  await db.delete(roles).where(eq(roles.id, roleId));
}

export async function listPermissions(
  actor: AuthActor,
): Promise<PermissionDTO[]> {
  requirePermission(actor, PERMISSIONS.permissionsRead);
  const db = getDatabase();

  const rows = await db
    .select()
    .from(permissions)
    .orderBy(asc(permissions.module), asc(permissions.key));

  return rows.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));
}

export async function createPermission(
  actor: AuthActor,
  input: {
    key: string;
    module: string;
    description: string;
  },
): Promise<PermissionDTO> {
  requirePermission(actor, PERMISSIONS.permissionsManage);
  const db = getDatabase();

  try {
    const [inserted] = await db
      .insert(permissions)
      .values({
        key: input.key.toLowerCase(),
        module: input.module.toLowerCase(),
        description: input.description,
        isSystem: false,
      })
      .returning();

    return {
      ...inserted,
      createdAt: inserted.createdAt.toISOString(),
      updatedAt: inserted.updatedAt.toISOString(),
    };
  } catch (error) {
    if (getPostgresErrorCode(error) === "23505") {
      throw new ConflictError("A permission with this key already exists.");
    }
    throw error;
  }
}

export async function updatePermission(
  actor: AuthActor,
  permissionId: string,
  input: {
    module?: string;
    description?: string;
  },
): Promise<PermissionDTO> {
  requirePermission(actor, PERMISSIONS.permissionsManage);
  const db = getDatabase();

  const [existing] = await db
    .select()
    .from(permissions)
    .where(eq(permissions.id, permissionId))
    .limit(1);
  if (!existing) throw new NotFoundError("Permission not found.");

  const [updated] = await db
    .update(permissions)
    .set({
      module: input.module?.toLowerCase() ?? existing.module,
      description: input.description ?? existing.description,
      updatedAt: new Date(),
    })
    .where(eq(permissions.id, permissionId))
    .returning();

  return {
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function deletePermission(
  actor: AuthActor,
  permissionId: string,
): Promise<void> {
  requirePermission(actor, PERMISSIONS.permissionsManage);
  const db = getDatabase();

  const [existing] = await db
    .select()
    .from(permissions)
    .where(eq(permissions.id, permissionId))
    .limit(1);
  if (!existing) throw new NotFoundError("Permission not found.");

  if (existing.isSystem) {
    throw new BadRequestError("System permissions cannot be deleted.");
  }

  await db.delete(permissions).where(eq(permissions.id, permissionId));
}
