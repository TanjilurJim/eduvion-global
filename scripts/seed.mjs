import { count, eq } from "drizzle-orm";
import { getDatabase } from "../src/infrastructure/database/index.ts";
import { hashPassword } from "../src/modules/auth/password.ts";
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_NAVIGATION,
  SEED_CMS_PAGES,
  SEED_SITE_SECTIONS,
  SEED_SITE_SETTINGS,
} from "../src/modules/cms/defaults.ts";
import {
  cmsPages,
  heroSlides,
  navigationItems,
  siteSections,
  siteSettings,
} from "../src/modules/cms/schema.ts";
import {
  SEED_PERMISSIONS,
  SEED_ROLES,
  SYSTEM_ROLE_SLUGS,
} from "../src/modules/users/constants.ts";
import {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "../src/modules/users/schema.ts";

const superAdminEmail = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD;
const superAdminName =
  process.env.SEED_SUPER_ADMIN_NAME?.trim() || "Super Admin";

if (!superAdminEmail || !superAdminPassword) {
  console.error(
    "SEED_SUPER_ADMIN_EMAIL and SEED_SUPER_ADMIN_PASSWORD are required to seed the Super Admin account.",
  );
  process.exit(1);
}

if (superAdminPassword.length < 8) {
  console.error("SEED_SUPER_ADMIN_PASSWORD must be at least 8 characters long.");
  process.exit(1);
}

const db = getDatabase();

try {
  await db.transaction(async (tx) => {
    const permissionIdByKey = new Map();

    for (const def of SEED_PERMISSIONS) {
      await tx
        .insert(permissions)
        .values({
          key: def.key,
          module: def.module,
          description: def.description,
          isSystem: true,
        })
        .onConflictDoNothing({ target: permissions.key });

      const [row] = await tx
        .select({ id: permissions.id })
        .from(permissions)
        .where(eq(permissions.key, def.key))
        .limit(1);

      if (row) permissionIdByKey.set(def.key, row.id);
    }

    const roleIdBySlug = new Map();

    for (const roleDef of SEED_ROLES) {
      await tx
        .insert(roles)
        .values({
          slug: roleDef.slug,
          name: roleDef.name,
          description: roleDef.description,
          isSystem: roleDef.isSystem,
          isSuperAdmin: roleDef.isSuperAdmin,
        })
        .onConflictDoNothing({ target: roles.slug });

      const [roleRow] = await tx
        .select({ id: roles.id })
        .from(roles)
        .where(eq(roles.slug, roleDef.slug))
        .limit(1);

      if (!roleRow) continue;
      roleIdBySlug.set(roleDef.slug, roleRow.id);

      for (const permKey of roleDef.permissionKeys) {
        const permId = permissionIdByKey.get(permKey);
        if (!permId) continue;
        await tx
          .insert(rolePermissions)
          .values({ roleId: roleRow.id, permissionId: permId })
          .onConflictDoNothing();
      }
    }

    const superAdminRoleId = roleIdBySlug.get(SYSTEM_ROLE_SLUGS.superAdmin);
    if (!superAdminRoleId) {
      throw new Error("Failed to resolve super_admin role.");
    }

    const [existingUser] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, superAdminEmail))
      .limit(1);

    let superAdminUserId;
    if (existingUser) {
      superAdminUserId = existingUser.id;
      console.log(`Super Admin user already exists (${superAdminEmail}). Ensuring role assignment.`);
    } else {
      const passwordHash = await hashPassword(superAdminPassword);
      const [created] = await tx
        .insert(users)
        .values({
          name: superAdminName,
          email: superAdminEmail,
          passwordHash,
          isActive: true,
        })
        .returning({ id: users.id });
      superAdminUserId = created.id;
      console.log(`Created Super Admin user (${superAdminEmail}).`);
    }

    await tx
      .insert(userRoles)
      .values({ userId: superAdminUserId, roleId: superAdminRoleId })
      .onConflictDoNothing();

    // Seed CMS pages registry (idempotent by slug).
    const pageIdByUrl = new Map();
    for (const pageDef of SEED_CMS_PAGES) {
      await tx
        .insert(cmsPages)
        .values(pageDef)
        .onConflictDoNothing({ target: cmsPages.slug });
      const [pageRow] = await tx
        .select({ id: cmsPages.id, url: cmsPages.url })
        .from(cmsPages)
        .where(eq(cmsPages.slug, pageDef.slug))
        .limit(1);
      if (pageRow) pageIdByUrl.set(pageRow.url, pageRow.id);
    }

    // Seed global site settings (only if missing so existing edits are preserved).
    for (const setting of SEED_SITE_SETTINGS) {
      await tx
        .insert(siteSettings)
        .values({ key: setting.key, value: setting.value })
        .onConflictDoNothing({ target: siteSettings.key });
    }

    // Seed editable page sections (only if missing).
    for (const section of SEED_SITE_SECTIONS) {
      await tx
        .insert(siteSections)
        .values({
          pageKey: section.pageKey,
          sectionKey: section.sectionKey,
          title: section.title,
          description: section.description,
          content: section.content,
          sortOrder: section.sortOrder,
          isVisible: true,
        })
        .onConflictDoNothing();
    }

    // Seed hero slides only when table is empty.
    const [{ total: existingSlides }] = await tx
      .select({ total: count() })
      .from(heroSlides);
    if (existingSlides === 0) {
      for (const slide of DEFAULT_HERO_SLIDES) {
        await tx.insert(heroSlides).values({
          country: slide.country,
          city: slide.city,
          imageUrl: slide.imageUrl,
          altText: slide.altText,
          routePath: slide.routePath,
          sortOrder: slide.sortOrder,
          isVisible: slide.isVisible,
        });
      }
    }

    // Seed nested navigation tree only when table is empty.
    const [{ total: existingNav }] = await tx
      .select({ total: count() })
      .from(navigationItems);
    if (existingNav === 0) {
      async function insertTree(nodes, parentId) {
        for (const node of nodes) {
          const [inserted] = await tx
            .insert(navigationItems)
            .values({
              location: node.location,
              parentId,
              pageId: pageIdByUrl.get(node.url) ?? null,
              label: node.label,
              url: node.url,
              menuType: node.menuType,
              imageUrl: node.imageUrl,
              city: node.city,
              sortOrder: node.sortOrder,
              isVisible: node.isVisible,
              openInNewTab: node.openInNewTab,
            })
            .returning({ id: navigationItems.id });
          if (node.children.length > 0) {
            await insertTree(node.children, inserted.id);
          }
        }
      }
      await insertTree(DEFAULT_NAVIGATION, null);
    }
  });

  console.log(
    `Seed complete: ${SEED_PERMISSIONS.length} permissions, ${SEED_ROLES.length} roles, Super Admin, and CMS defaults verified.`,
  );
} catch (error) {
  console.error("Database seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.$client.end();
}
