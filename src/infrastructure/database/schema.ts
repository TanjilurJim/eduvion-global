// Re-export module-owned tables here so Drizzle Kit discovers the full schema.
export {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "../../modules/users/schema";
export { refreshTokens } from "../../modules/auth/schema";
export {
  cmsArchives,
  cmsMedia,
  cmsPages,
  heroSlides,
  navigationItems,
  siteSections,
  siteSettings,
} from "../../modules/cms/schema";
