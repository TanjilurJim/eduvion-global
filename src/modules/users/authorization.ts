import { ForbiddenError } from "@/shared/errors";

export interface ActorRoleSummary {
  id: string;
  slug: string;
  name: string;
  isSuperAdmin: boolean;
}

export interface AuthActor {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  tokenVersion: number;
  sessionId: string;
  // Preserve attribution without inheriting the administrator's permissions.
  mimickedBy?: { id: string; name: string };
  isSuperAdmin: boolean;
  roles: ActorRoleSummary[];
  permissions: string[];
}

export function hasPermission(actor: AuthActor, permissionKey: string): boolean {
  if (!actor.isActive) return false;
  if (actor.isSuperAdmin) return true;
  return actor.permissions.includes(permissionKey);
}

export function hasAnyPermission(
  actor: AuthActor,
  permissionKeys: readonly string[],
): boolean {
  if (!actor.isActive) return false;
  if (actor.isSuperAdmin) return true;
  return permissionKeys.some((key) => actor.permissions.includes(key));
}

export function requirePermission(actor: AuthActor, permissionKey: string): void {
  if (!hasPermission(actor, permissionKey)) {
    throw new ForbiddenError(
      `Missing required permission: ${permissionKey}`,
      "missing_permission",
    );
  }
}

export function requireAnyPermission(
  actor: AuthActor,
  permissionKeys: readonly string[],
): void {
  if (!hasAnyPermission(actor, permissionKeys)) {
    throw new ForbiddenError(
      `Missing required permission (${permissionKeys.join(" or ")})`,
      "missing_permission",
    );
  }
}

export function requireSuperAdmin(actor: AuthActor): void {
  if (!actor.isActive || !actor.isSuperAdmin) {
    throw new ForbiddenError("Super Admin access required.", "super_admin_required");
  }
}
