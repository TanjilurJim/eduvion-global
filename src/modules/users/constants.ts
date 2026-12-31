export const SYSTEM_ROLE_SLUGS = {
  superAdmin: "super_admin",
  employee: "employee",
  student: "student",
  user: "user",
} as const;

export type SystemRoleSlug =
  (typeof SYSTEM_ROLE_SLUGS)[keyof typeof SYSTEM_ROLE_SLUGS];

export interface SeedPermissionDef {
  key: string;
  module: string;
  description: string;
}

export interface SeedRoleDef {
  slug: string;
  name: string;
  description: string;
  isSystem: boolean;
  isSuperAdmin: boolean;
  permissionKeys: readonly string[];
}

export const PERMISSIONS = {
  adminAccess: "admin.access",
  usersRead: "users.read",
  usersCreate: "users.create",
  usersUpdate: "users.update",
  usersDelete: "users.delete",
  rolesRead: "roles.read",
  rolesManage: "roles.manage",
  permissionsRead: "permissions.read",
  permissionsManage: "permissions.manage",
  cmsRead: "cms.read",
  cmsManage: "cms.manage",
  cmsDeleteForever: "cms.delete_forever",
} as const;

export const SEED_PERMISSIONS: readonly SeedPermissionDef[] = [
  {
    key: PERMISSIONS.adminAccess,
    module: "admin",
    description: "Access the administrative backpanel",
  },
  {
    key: PERMISSIONS.usersRead,
    module: "users",
    description: "View user accounts and assigned roles",
  },
  {
    key: PERMISSIONS.usersCreate,
    module: "users",
    description: "Create new user accounts",
  },
  {
    key: PERMISSIONS.usersUpdate,
    module: "users",
    description: "Edit user accounts, status, and role assignments",
  },
  {
    key: PERMISSIONS.usersDelete,
    module: "users",
    description: "Delete user accounts",
  },
  {
    key: PERMISSIONS.rolesRead,
    module: "roles",
    description: "View roles and their assigned permissions",
  },
  {
    key: PERMISSIONS.rolesManage,
    module: "roles",
    description: "Create, update, and delete roles and assign permissions",
  },
  {
    key: PERMISSIONS.permissionsRead,
    module: "permissions",
    description: "View permission definitions",
  },
  {
    key: PERMISSIONS.permissionsManage,
    module: "permissions",
    description: "Create, update, and delete custom permission definitions",
  },
  {
    key: PERMISSIONS.cmsRead,
    module: "cms",
    description: "View Site Settings, navigation, pages, hero banners, sections, and archives",
  },
  {
    key: PERMISSIONS.cmsManage,
    module: "cms",
    description: "Update branding, navigation, pages, hero banners, sections, upload media, and restore archives",
  },
  {
    key: PERMISSIONS.cmsDeleteForever,
    module: "cms",
    description: "Permanently delete archived content snapshots",
  },
];

export const SEED_ROLES: readonly SeedRoleDef[] = [
  {
    slug: SYSTEM_ROLE_SLUGS.superAdmin,
    name: "Super Admin",
    description:
      "Unrestricted access to every current and future module. Protected system role.",
    isSystem: true,
    isSuperAdmin: true,
    // Super Admin bypasses all checks in code even for future permissions not listed here.
    permissionKeys: SEED_PERMISSIONS.map((p) => p.key),
  },
  {
    slug: SYSTEM_ROLE_SLUGS.employee,
    name: "Employee",
    description: "Internal Eduvion Global staff member.",
    isSystem: true,
    isSuperAdmin: false,
    permissionKeys: [PERMISSIONS.adminAccess],
  },
  {
    slug: SYSTEM_ROLE_SLUGS.student,
    name: "Student",
    description: "Student account for future portal features.",
    isSystem: true,
    isSuperAdmin: false,
    permissionKeys: [],
  },
  {
    slug: SYSTEM_ROLE_SLUGS.user,
    name: "User",
    description: "Standard registered user account.",
    isSystem: true,
    isSuperAdmin: false,
    permissionKeys: [],
  },
];
