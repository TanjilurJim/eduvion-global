import "server-only";
import { eq, inArray } from "drizzle-orm";
import { getDatabase } from "@/infrastructure/database";
import type { ActorRoleSummary } from "./authorization";
import {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "./schema";

export interface UserAccessSnapshot {
  isSuperAdmin: boolean;
  roles: ActorRoleSummary[];
  permissions: string[];
}

export interface SafeUserDTO {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  // Pre-migration and seeded accounts may have no recorded creator.
  addedById: string | null;
  addedByName: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  roles: ActorRoleSummary[];
}

export interface RoleDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  isSystem: boolean;
  isSuperAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  permissions: Array<{
    id: string;
    key: string;
    module: string;
    description: string;
  }>;
}

export interface PermissionDTO {
  id: string;
  key: string;
  module: string;
  description: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getUserAccessSnapshot(
  userId: string,
): Promise<UserAccessSnapshot> {
  const db = getDatabase();

  const assignedRoles = await db
    .select({
      id: roles.id,
      slug: roles.slug,
      name: roles.name,
      isSuperAdmin: roles.isSuperAdmin,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, userId));

  const isSuperAdmin = assignedRoles.some((role) => role.isSuperAdmin);
  if (assignedRoles.length === 0) {
    return { isSuperAdmin: false, roles: [], permissions: [] };
  }

  const roleIds = assignedRoles.map((r) => r.id);
  const permRows = await db
    .select({ key: permissions.key })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(inArray(rolePermissions.roleId, roleIds));

  const uniquePermissions = Array.from(new Set(permRows.map((p) => p.key))).sort();

  return {
    isSuperAdmin,
    roles: assignedRoles,
    permissions: uniquePermissions,
  };
}

export async function findActiveUserForAuth(userId: string) {
  const db = getDatabase();
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      isActive: users.isActive,
      tokenVersion: users.tokenVersion,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user ?? null;
}

export async function findUserByEmailForLogin(email: string) {
  const db = getDatabase();
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      passwordHash: users.passwordHash,
      isActive: users.isActive,
      tokenVersion: users.tokenVersion,
    })
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);
  return user ?? null;
}

export async function touchUserLastLogin(userId: string): Promise<void> {
  const db = getDatabase();
  await db
    .update(users)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId));
}
