import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getDatabase } from "@/infrastructure/database";
import { requirePermission, type AuthActor } from "@/modules/users/authorization";
import { PERMISSIONS } from "@/modules/users/constants";
import {
  BadRequestError,
  ConflictError,
  getPostgresErrorCode,
  NotFoundError,
} from "@/shared/errors";
import {
  cmsArchives,
  cmsMedia,
  cmsPages,
  heroSlides,
  navigationItems,
  siteSections,
  siteSettings,
} from "./schema";
import { buildNavTree, wouldCreateNavCycle } from "./tree";
import type {
  ArchiveEntryDTO,
  CmsPageDTO,
  HeroSlideDTO,
  MediaAssetDTO,
  NavItemNode,
  SiteSectionDTO,
} from "./types";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_FAVICON_BYTES,
  MAX_LOADER_BYTES,
  MAX_MEDIA_BYTES,
  SETTING_SCHEMAS,
  type SiteSettingKey,
} from "./validators";

function revalidateWebsite() {
  try {
    revalidateTag("cms-site", "max");
    revalidatePath("/", "layout");
  } catch {
    // Allow service calls outside a Next.js request context (e.g. unit tests).
  }
}

async function archiveSnapshot(
  tx: Parameters<Parameters<ReturnType<typeof getDatabase>["transaction"]>[0]>[0],
  input: {
    actor: AuthActor;
    entityType:
      | "site_setting"
      | "site_section"
      | "hero_slide"
      | "navigation_item"
      | "cms_page";
    entityId: string | null;
    entityKey: string;
    label: string;
    action: "updated" | "deleted";
    snapshot: Record<string, unknown>;
  },
) {
  await tx.insert(cmsArchives).values({
    entityType: input.entityType,
    entityId: input.entityId,
    entityKey: input.entityKey,
    label: input.label,
    action: input.action,
    snapshot: input.snapshot,
    archivedById: input.actor.id,
    archivedByName: input.actor.name,
  });
}

// ── Settings ─────────────────────────────────────────────────────────────────

export async function listSettings(actor: AuthActor) {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const rows = await db.select().from(siteSettings).orderBy(asc(siteSettings.key));
  return rows.map((row) => ({
    id: row.id,
    key: row.key,
    value: row.value,
    updatedByName: row.updatedByName,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function updateSetting(
  actor: AuthActor,
  key: string,
  rawValue: unknown,
) {
  requirePermission(actor, PERMISSIONS.cmsManage);
  if (!(key in SETTING_SCHEMAS)) {
    throw new BadRequestError(`Unknown site setting key: ${key}`);
  }
  const parsed = SETTING_SCHEMAS[key as SiteSettingKey].safeParse(rawValue);
  if (!parsed.success) {
    throw new BadRequestError(
      parsed.error.issues[0]?.message ?? "Invalid site setting value.",
    );
  }
  const value = parsed.data as unknown as Record<string, unknown>;
  const db = getDatabase();

  const saved = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, key))
      .limit(1);

    if (existing) {
      await archiveSnapshot(tx, {
        actor,
        entityType: "site_setting",
        entityId: existing.id,
        entityKey: key,
        label: `Setting "${key}" before update`,
        action: "updated",
        snapshot: { key: existing.key, value: existing.value },
      });

      const [updated] = await tx
        .update(siteSettings)
        .set({
          value,
          updatedById: actor.id,
          updatedByName: actor.name,
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.id, existing.id))
        .returning();
      return updated;
    }

    const [inserted] = await tx
      .insert(siteSettings)
      .values({
        key,
        value,
        updatedById: actor.id,
        updatedByName: actor.name,
      })
      .returning();
    return inserted;
  });

  revalidateWebsite();
  return {
    id: saved.id,
    key: saved.key,
    value: saved.value,
    updatedByName: saved.updatedByName,
    updatedAt: saved.updatedAt.toISOString(),
  };
}

// ── Pages Registry ───────────────────────────────────────────────────────────

export async function listPages(actor: AuthActor): Promise<CmsPageDTO[]> {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const rows = await db.select().from(cmsPages).orderBy(asc(cmsPages.title));
  return rows.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    url: p.url,
    description: p.description,
    isSystem: p.isSystem,
    isVisible: p.isVisible,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));
}

export async function createPage(
  actor: AuthActor,
  input: {
    title: string;
    slug: string;
    url: string;
    description: string;
    isVisible: boolean;
    hasBanner?: boolean;
  },
): Promise<CmsPageDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  try {
    const row = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(cmsPages)
        .values({
          title: input.title,
          slug: input.slug,
          url: input.url,
          description: input.description,
          isVisible: input.isVisible,
          isSystem: false,
        })
        .returning();

      // Auto-create an editable Page Banner section when requested so admins can immediately upload a hero image.
      if (input.hasBanner !== false && input.slug !== "home") {
        await tx
          .insert(siteSections)
          .values({
            pageKey: "banner",
            sectionKey: input.slug,
            title: `${input.title} Page Banner`,
            description: `Top banner shown on ${input.url}.`,
            content: {
              label: input.title,
              titlePrefix: "",
              titleEmphasis: input.title,
              titleSuffix: "",
              description: input.description || `Explore ${input.title} with Eduvion Global.`,
              imageUrl: "",
              href: "#contact",
              linkLabel: "Talk to a counsellor",
            },
            sortOrder: 50,
            isVisible: true,
            updatedById: actor.id,
            updatedByName: actor.name,
          })
          .onConflictDoNothing();
      }

      return inserted;
    });
    revalidateWebsite();
    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      url: row.url,
      description: row.description,
      isSystem: row.isSystem,
      isVisible: row.isVisible,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch (err) {
    if (getPostgresErrorCode(err) === "23505") {
      throw new ConflictError("A page with this slug or URL already exists.");
    }
    throw err;
  }
}

export async function updatePage(
  actor: AuthActor,
  id: string,
  input: Partial<{
    title: string;
    slug: string;
    url: string;
    description: string;
    isVisible: boolean;
  }>,
): Promise<CmsPageDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  try {
    const updated = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(cmsPages)
        .where(eq(cmsPages.id, id))
        .limit(1);
      if (!existing) throw new NotFoundError("Page not found.");

      await archiveSnapshot(tx, {
        actor,
        entityType: "cms_page",
        entityId: existing.id,
        entityKey: existing.slug,
        label: `Page "${existing.title}" before update`,
        action: "updated",
        snapshot: {
          id: existing.id,
          title: existing.title,
          slug: existing.slug,
          url: existing.url,
          description: existing.description,
          isSystem: existing.isSystem,
          isVisible: existing.isVisible,
        },
      });

      const [row] = await tx
        .update(cmsPages)
        .set({
          title: input.title ?? existing.title,
          slug: input.slug ?? existing.slug,
          url: input.url ?? existing.url,
          description: input.description ?? existing.description,
          isVisible: input.isVisible ?? existing.isVisible,
          updatedAt: new Date(),
        })
        .where(eq(cmsPages.id, id))
        .returning();
      return row;
    });
    revalidateWebsite();
    return {
      id: updated.id,
      title: updated.title,
      slug: updated.slug,
      url: updated.url,
      description: updated.description,
      isSystem: updated.isSystem,
      isVisible: updated.isVisible,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (err) {
    if (getPostgresErrorCode(err) === "23505") {
      throw new ConflictError("A page with this slug or URL already exists.");
    }
    throw err;
  }
}

export async function deletePage(actor: AuthActor, id: string): Promise<void> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(cmsPages)
      .where(eq(cmsPages.id, id))
      .limit(1);
    if (!existing) throw new NotFoundError("Page not found.");
    if (existing.isSystem) {
      throw new BadRequestError("Built-in system pages cannot be deleted.");
    }

    await archiveSnapshot(tx, {
      actor,
      entityType: "cms_page",
      entityId: existing.id,
      entityKey: existing.slug,
      label: `Deleted page "${existing.title}"`,
      action: "deleted",
      snapshot: {
        id: existing.id,
        title: existing.title,
        slug: existing.slug,
        url: existing.url,
        description: existing.description,
        isSystem: existing.isSystem,
        isVisible: existing.isVisible,
      },
    });

    await tx.delete(cmsPages).where(eq(cmsPages.id, id));
  });
  revalidateWebsite();
}

// ── Navigation Tree ──────────────────────────────────────────────────────────

export async function listNavigation(
  actor: AuthActor,
  location = "header",
): Promise<{ flat: NavItemNode[]; tree: NavItemNode[] }> {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const rows = await db
    .select()
    .from(navigationItems)
    .where(eq(navigationItems.location, location))
    .orderBy(asc(navigationItems.sortOrder));

  const flat: NavItemNode[] = rows.map((r) => ({
    id: r.id,
    location: r.location,
    parentId: r.parentId,
    pageId: r.pageId,
    label: r.label,
    url: r.url,
    menuType:
      r.menuType === "dropdown" || r.menuType === "mega_destinations"
        ? r.menuType
        : "link",
    imageUrl: r.imageUrl,
    city: r.city,
    sortOrder: r.sortOrder,
    isVisible: r.isVisible,
    openInNewTab: r.openInNewTab,
    children: [],
  }));

  return { flat, tree: buildNavTree(rows) };
}

export async function createNavItem(
  actor: AuthActor,
  input: {
    location: string;
    parentId: string | null;
    pageId: string | null;
    label: string;
    url: string;
    menuType: "link" | "dropdown" | "mega_destinations";
    imageUrl: string | null;
    city: string | null;
    sortOrder: number;
    isVisible: boolean;
    openInNewTab: boolean;
  },
) {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();

  if (input.parentId) {
    const [parent] = await db
      .select({ id: navigationItems.id })
      .from(navigationItems)
      .where(eq(navigationItems.id, input.parentId))
      .limit(1);
    if (!parent) throw new BadRequestError("Parent menu item not found.");
  }

  const [row] = await db
    .insert(navigationItems)
    .values({
      ...input,
      imageUrl: input.imageUrl || null,
      city: input.city || null,
    })
    .returning();

  revalidateWebsite();
  return row;
}

export async function updateNavItem(
  actor: AuthActor,
  id: string,
  input: Partial<{
    location: string;
    parentId: string | null;
    pageId: string | null;
    label: string;
    url: string;
    menuType: "link" | "dropdown" | "mega_destinations";
    imageUrl: string | null;
    city: string | null;
    sortOrder: number;
    isVisible: boolean;
    openInNewTab: boolean;
  }>,
) {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();

  const updated = await db.transaction(async (tx) => {
    const allRows = await tx
      .select({ id: navigationItems.id, parentId: navigationItems.parentId })
      .from(navigationItems);

    const [existing] = await tx
      .select()
      .from(navigationItems)
      .where(eq(navigationItems.id, id))
      .limit(1);
    if (!existing) throw new NotFoundError("Navigation item not found.");

    if (
      input.parentId !== undefined &&
      wouldCreateNavCycle(allRows, id, input.parentId)
    ) {
      throw new BadRequestError(
        "A navigation item cannot be nested inside itself or its own descendant.",
      );
    }

    await archiveSnapshot(tx, {
      actor,
      entityType: "navigation_item",
      entityId: existing.id,
      entityKey: existing.label,
      label: `Nav item "${existing.label}" before update`,
      action: "updated",
      snapshot: {
        id: existing.id,
        location: existing.location,
        parentId: existing.parentId,
        pageId: existing.pageId,
        label: existing.label,
        url: existing.url,
        menuType: existing.menuType,
        imageUrl: existing.imageUrl,
        city: existing.city,
        sortOrder: existing.sortOrder,
        isVisible: existing.isVisible,
        openInNewTab: existing.openInNewTab,
      },
    });

    const [row] = await tx
      .update(navigationItems)
      .set({
        location: input.location ?? existing.location,
        parentId: input.parentId !== undefined ? input.parentId : existing.parentId,
        pageId: input.pageId !== undefined ? input.pageId : existing.pageId,
        label: input.label ?? existing.label,
        url: input.url ?? existing.url,
        menuType: input.menuType ?? existing.menuType,
        imageUrl:
          input.imageUrl !== undefined ? input.imageUrl || null : existing.imageUrl,
        city: input.city !== undefined ? input.city || null : existing.city,
        sortOrder: input.sortOrder ?? existing.sortOrder,
        isVisible: input.isVisible ?? existing.isVisible,
        openInNewTab: input.openInNewTab ?? existing.openInNewTab,
        updatedAt: new Date(),
      })
      .where(eq(navigationItems.id, id))
      .returning();

    return row;
  });

  revalidateWebsite();
  return updated;
}

export async function deleteNavItem(actor: AuthActor, id: string): Promise<void> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(navigationItems)
      .where(eq(navigationItems.id, id))
      .limit(1);
    if (!existing) throw new NotFoundError("Navigation item not found.");

    await archiveSnapshot(tx, {
      actor,
      entityType: "navigation_item",
      entityId: existing.id,
      entityKey: existing.label,
      label: `Deleted nav item "${existing.label}"`,
      action: "deleted",
      snapshot: {
        id: existing.id,
        location: existing.location,
        parentId: existing.parentId,
        pageId: existing.pageId,
        label: existing.label,
        url: existing.url,
        menuType: existing.menuType,
        imageUrl: existing.imageUrl,
        city: existing.city,
        sortOrder: existing.sortOrder,
        isVisible: existing.isVisible,
        openInNewTab: existing.openInNewTab,
      },
    });

    await tx.delete(navigationItems).where(eq(navigationItems.id, id));
  });

  revalidateWebsite();
}

// ── Hero Slides ──────────────────────────────────────────────────────────────

export async function listHeroSlides(actor: AuthActor): Promise<HeroSlideDTO[]> {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const rows = await db
    .select()
    .from(heroSlides)
    .orderBy(asc(heroSlides.sortOrder));
  return rows.map((s) => ({
    id: s.id,
    country: s.country,
    city: s.city,
    imageUrl: s.imageUrl,
    altText: s.altText,
    routePath: s.routePath,
    sortOrder: s.sortOrder,
    isVisible: s.isVisible,
  }));
}

export async function createHeroSlide(
  actor: AuthActor,
  input: Omit<HeroSlideDTO, "id">,
): Promise<HeroSlideDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  const [row] = await db.insert(heroSlides).values(input).returning();
  revalidateWebsite();
  return {
    id: row.id,
    country: row.country,
    city: row.city,
    imageUrl: row.imageUrl,
    altText: row.altText,
    routePath: row.routePath,
    sortOrder: row.sortOrder,
    isVisible: row.isVisible,
  };
}

export async function updateHeroSlide(
  actor: AuthActor,
  id: string,
  input: Partial<Omit<HeroSlideDTO, "id">>,
): Promise<HeroSlideDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  const updated = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(heroSlides)
      .where(eq(heroSlides.id, id))
      .limit(1);
    if (!existing) throw new NotFoundError("Hero slide not found.");

    await archiveSnapshot(tx, {
      actor,
      entityType: "hero_slide",
      entityId: existing.id,
      entityKey: `${existing.country} / ${existing.city}`,
      label: `Hero slide "${existing.country} — ${existing.city}" before update`,
      action: "updated",
      snapshot: {
        id: existing.id,
        country: existing.country,
        city: existing.city,
        imageUrl: existing.imageUrl,
        altText: existing.altText,
        routePath: existing.routePath,
        sortOrder: existing.sortOrder,
        isVisible: existing.isVisible,
      },
    });

    const [row] = await tx
      .update(heroSlides)
      .set({
        country: input.country ?? existing.country,
        city: input.city ?? existing.city,
        imageUrl: input.imageUrl ?? existing.imageUrl,
        altText: input.altText ?? existing.altText,
        routePath: input.routePath ?? existing.routePath,
        sortOrder: input.sortOrder ?? existing.sortOrder,
        isVisible: input.isVisible ?? existing.isVisible,
        updatedAt: new Date(),
      })
      .where(eq(heroSlides.id, id))
      .returning();
    return row;
  });

  revalidateWebsite();
  return {
    id: updated.id,
    country: updated.country,
    city: updated.city,
    imageUrl: updated.imageUrl,
    altText: updated.altText,
    routePath: updated.routePath,
    sortOrder: updated.sortOrder,
    isVisible: updated.isVisible,
  };
}

export async function deleteHeroSlide(actor: AuthActor, id: string): Promise<void> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(heroSlides)
      .where(eq(heroSlides.id, id))
      .limit(1);
    if (!existing) throw new NotFoundError("Hero slide not found.");

    await archiveSnapshot(tx, {
      actor,
      entityType: "hero_slide",
      entityId: existing.id,
      entityKey: `${existing.country} / ${existing.city}`,
      label: `Deleted hero slide "${existing.country} — ${existing.city}"`,
      action: "deleted",
      snapshot: {
        id: existing.id,
        country: existing.country,
        city: existing.city,
        imageUrl: existing.imageUrl,
        altText: existing.altText,
        routePath: existing.routePath,
        sortOrder: existing.sortOrder,
        isVisible: existing.isVisible,
      },
    });

    await tx.delete(heroSlides).where(eq(heroSlides.id, id));
  });
  revalidateWebsite();
}

// ── Site Sections ────────────────────────────────────────────────────────────

export async function listSections(actor: AuthActor): Promise<SiteSectionDTO[]> {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const rows = await db
    .select()
    .from(siteSections)
    .orderBy(asc(siteSections.pageKey), asc(siteSections.sortOrder));
  return rows.map((s) => ({
    id: s.id,
    pageKey: s.pageKey,
    sectionKey: s.sectionKey,
    title: s.title,
    description: s.description,
    content: s.content,
    sortOrder: s.sortOrder,
    isVisible: s.isVisible,
    updatedByName: s.updatedByName,
    updatedAt: s.updatedAt.toISOString(),
  }));
}

export async function createSection(
  actor: AuthActor,
  input: {
    pageKey: string;
    sectionKey: string;
    title: string;
    description: string;
    content: Record<string, unknown>;
    isVisible: boolean;
    sortOrder: number;
  },
): Promise<SiteSectionDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  try {
    const [row] = await db
      .insert(siteSections)
      .values({
        pageKey: input.pageKey.toLowerCase(),
        sectionKey: input.sectionKey.toLowerCase(),
        title: input.title,
        description: input.description,
        content: input.content,
        isVisible: input.isVisible,
        sortOrder: input.sortOrder,
        updatedById: actor.id,
        updatedByName: actor.name,
      })
      .returning();
    revalidateWebsite();
    return {
      id: row.id,
      pageKey: row.pageKey,
      sectionKey: row.sectionKey,
      title: row.title,
      description: row.description,
      content: row.content,
      sortOrder: row.sortOrder,
      isVisible: row.isVisible,
      updatedByName: row.updatedByName,
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch (err) {
    if (getPostgresErrorCode(err) === "23505") {
      throw new ConflictError("This page already has a section with that key.");
    }
    throw err;
  }
}

export async function updateSection(
  actor: AuthActor,
  id: string,
  input: {
    title?: string;
    description?: string;
    content?: Record<string, unknown>;
    isVisible?: boolean;
    sortOrder?: number;
  },
): Promise<SiteSectionDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();
  const updated = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(siteSections)
      .where(eq(siteSections.id, id))
      .limit(1);
    if (!existing) throw new NotFoundError("Section not found.");

    await archiveSnapshot(tx, {
      actor,
      entityType: "site_section",
      entityId: existing.id,
      entityKey: `${existing.pageKey}/${existing.sectionKey}`,
      label: `Section "${existing.title}" before update`,
      action: "updated",
      snapshot: {
        id: existing.id,
        pageKey: existing.pageKey,
        sectionKey: existing.sectionKey,
        title: existing.title,
        description: existing.description,
        content: existing.content,
        sortOrder: existing.sortOrder,
        isVisible: existing.isVisible,
      },
    });

    const [row] = await tx
      .update(siteSections)
      .set({
        title: input.title ?? existing.title,
        description: input.description ?? existing.description,
        content: input.content ?? existing.content,
        isVisible: input.isVisible ?? existing.isVisible,
        sortOrder: input.sortOrder ?? existing.sortOrder,
        updatedById: actor.id,
        updatedByName: actor.name,
        updatedAt: new Date(),
      })
      .where(eq(siteSections.id, id))
      .returning();
    return row;
  });

  revalidateWebsite();
  return {
    id: updated.id,
    pageKey: updated.pageKey,
    sectionKey: updated.sectionKey,
    title: updated.title,
    description: updated.description,
    content: updated.content,
    sortOrder: updated.sortOrder,
    isVisible: updated.isVisible,
    updatedByName: updated.updatedByName,
    updatedAt: updated.updatedAt.toISOString(),
  };
}

// ── Media Uploads ────────────────────────────────────────────────────────────

function maxBytesForCategory(category: string): number {
  if (category === "favicon") return MAX_FAVICON_BYTES;
  if (category === "loader") return MAX_LOADER_BYTES;
  return MAX_MEDIA_BYTES;
}

export async function listMedia(actor: AuthActor): Promise<MediaAssetDTO[]> {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const rows = await db
    .select({
      id: cmsMedia.id,
      filename: cmsMedia.filename,
      mimeType: cmsMedia.mimeType,
      sizeBytes: cmsMedia.sizeBytes,
      category: cmsMedia.category,
      altText: cmsMedia.altText,
      uploadedByName: cmsMedia.uploadedByName,
      createdAt: cmsMedia.createdAt,
    })
    .from(cmsMedia)
    .orderBy(desc(cmsMedia.createdAt));

  return rows.map((m) => ({
    ...m,
    url: `/api/media/${m.id}`,
    createdAt: m.createdAt.toISOString(),
  }));
}

export async function uploadMedia(
  actor: AuthActor,
  input: {
    filename: string;
    mimeType: string;
    category: string;
    altText: string;
    buffer: Buffer;
  },
): Promise<MediaAssetDTO> {
  requirePermission(actor, PERMISSIONS.cmsManage);

  if (
    !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(input.mimeType)
  ) {
    throw new BadRequestError(
      "Unsupported file type. Upload PNG, JPG, WebP, GIF, SVG, or ICO.",
    );
  }

  const limit = maxBytesForCategory(input.category);
  if (input.buffer.length === 0) {
    throw new BadRequestError("Uploaded file is empty.");
  }
  if (input.buffer.length > limit) {
    throw new BadRequestError(
      `File exceeds the maximum allowed size of ${Math.round(limit / 1024)} KB.`,
    );
  }

  const safeName = input.filename.replace(/[^\w.-]/g, "_").slice(0, 180) || "asset";
  const db = getDatabase();
  const [inserted] = await db
    .insert(cmsMedia)
    .values({
      filename: safeName,
      mimeType: input.mimeType,
      sizeBytes: input.buffer.length,
      category: input.category.slice(0, 60),
      altText: input.altText.slice(0, 255),
      data: input.buffer,
      uploadedById: actor.id,
      uploadedByName: actor.name,
    })
    .returning({
      id: cmsMedia.id,
      filename: cmsMedia.filename,
      mimeType: cmsMedia.mimeType,
      sizeBytes: cmsMedia.sizeBytes,
      category: cmsMedia.category,
      altText: cmsMedia.altText,
      uploadedByName: cmsMedia.uploadedByName,
      createdAt: cmsMedia.createdAt,
    });

  return {
    ...inserted,
    url: `/api/media/${inserted.id}`,
    createdAt: inserted.createdAt.toISOString(),
  };
}

export async function getMediaBinary(id: string) {
  const db = getDatabase();
  const [row] = await db
    .select({
      mimeType: cmsMedia.mimeType,
      data: cmsMedia.data,
      filename: cmsMedia.filename,
    })
    .from(cmsMedia)
    .where(eq(cmsMedia.id, id))
    .limit(1);
  return row ?? null;
}

// ── Archives / Version History ───────────────────────────────────────────────

export async function listArchives(
  actor: AuthActor,
  entityType?: string,
): Promise<ArchiveEntryDTO[]> {
  requirePermission(actor, PERMISSIONS.cmsRead);
  const db = getDatabase();
  const query = db
    .select()
    .from(cmsArchives)
    .orderBy(desc(cmsArchives.createdAt))
    .limit(200);

  const rows = entityType
    ? await query.where(eq(cmsArchives.entityType, entityType))
    : await query;

  return rows.map((a) => ({
    id: a.id,
    entityType: a.entityType,
    entityId: a.entityId,
    entityKey: a.entityKey,
    label: a.label,
    action: a.action,
    snapshot: a.snapshot,
    archivedByName: a.archivedByName,
    createdAt: a.createdAt.toISOString(),
  }));
}

export async function restoreArchive(
  actor: AuthActor,
  archiveId: string,
): Promise<void> {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const db = getDatabase();

  await db.transaction(async (tx) => {
    const [entry] = await tx
      .select()
      .from(cmsArchives)
      .where(eq(cmsArchives.id, archiveId))
      .limit(1);
    if (!entry) throw new NotFoundError("Archive snapshot not found.");

    const snap = entry.snapshot;

    if (entry.entityType === "site_setting") {
      const key = String(snap.key ?? entry.entityKey);
      const value = (snap.value ?? {}) as Record<string, unknown>;
      const [current] = await tx
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, key))
        .limit(1);
      if (current) {
        await archiveSnapshot(tx, {
          actor,
          entityType: "site_setting",
          entityId: current.id,
          entityKey: key,
          label: `Setting "${key}" before restore`,
          action: "updated",
          snapshot: { key: current.key, value: current.value },
        });
        await tx
          .update(siteSettings)
          .set({ value, updatedById: actor.id, updatedByName: actor.name, updatedAt: new Date() })
          .where(eq(siteSettings.id, current.id));
      } else {
        await tx.insert(siteSettings).values({
          key,
          value,
          updatedById: actor.id,
          updatedByName: actor.name,
        });
      }
    } else if (entry.entityType === "site_section") {
      const targetId = entry.entityId;
      if (!targetId) throw new BadRequestError("Archive is missing section id.");
      const [current] = await tx
        .select()
        .from(siteSections)
        .where(eq(siteSections.id, targetId))
        .limit(1);
      if (!current) throw new NotFoundError("Target section no longer exists.");
      await archiveSnapshot(tx, {
        actor,
        entityType: "site_section",
        entityId: current.id,
        entityKey: `${current.pageKey}/${current.sectionKey}`,
        label: `Section "${current.title}" before restore`,
        action: "updated",
        snapshot: {
          id: current.id,
          pageKey: current.pageKey,
          sectionKey: current.sectionKey,
          title: current.title,
          description: current.description,
          content: current.content,
          sortOrder: current.sortOrder,
          isVisible: current.isVisible,
        },
      });
      await tx
        .update(siteSections)
        .set({
          title: String(snap.title ?? current.title),
          description: String(snap.description ?? current.description),
          content: (snap.content ?? current.content) as Record<string, unknown>,
          isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : current.isVisible,
          sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : current.sortOrder,
          updatedById: actor.id,
          updatedByName: actor.name,
          updatedAt: new Date(),
        })
        .where(eq(siteSections.id, current.id));
    } else if (entry.entityType === "hero_slide") {
      const targetId = entry.entityId;
      const [current] = targetId
        ? await tx.select().from(heroSlides).where(eq(heroSlides.id, targetId)).limit(1)
        : [];
      if (current) {
        await archiveSnapshot(tx, {
          actor,
          entityType: "hero_slide",
          entityId: current.id,
          entityKey: `${current.country} / ${current.city}`,
          label: `Hero slide "${current.country} — ${current.city}" before restore`,
          action: "updated",
          snapshot: {
            id: current.id,
            country: current.country,
            city: current.city,
            imageUrl: current.imageUrl,
            altText: current.altText,
            routePath: current.routePath,
            sortOrder: current.sortOrder,
            isVisible: current.isVisible,
          },
        });
        await tx
          .update(heroSlides)
          .set({
            country: String(snap.country ?? current.country),
            city: String(snap.city ?? current.city),
            imageUrl: String(snap.imageUrl ?? current.imageUrl),
            altText: String(snap.altText ?? current.altText),
            routePath: String(snap.routePath ?? current.routePath),
            sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : current.sortOrder,
            isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : current.isVisible,
            updatedAt: new Date(),
          })
          .where(eq(heroSlides.id, current.id));
      } else {
        await tx.insert(heroSlides).values({
          country: String(snap.country ?? "Destination"),
          city: String(snap.city ?? "City"),
          imageUrl: String(snap.imageUrl ?? "/landing/sydney.webp"),
          altText: String(snap.altText ?? ""),
          routePath: String(snap.routePath ?? ""),
          sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : 0,
          isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : true,
        });
      }
    } else if (entry.entityType === "navigation_item") {
      const targetId = entry.entityId;
      const [current] = targetId
        ? await tx
            .select()
            .from(navigationItems)
            .where(eq(navigationItems.id, targetId))
            .limit(1)
        : [];
      if (current) {
        await archiveSnapshot(tx, {
          actor,
          entityType: "navigation_item",
          entityId: current.id,
          entityKey: current.label,
          label: `Nav item "${current.label}" before restore`,
          action: "updated",
          snapshot: {
            id: current.id,
            location: current.location,
            parentId: current.parentId,
            pageId: current.pageId,
            label: current.label,
            url: current.url,
            menuType: current.menuType,
            imageUrl: current.imageUrl,
            city: current.city,
            sortOrder: current.sortOrder,
            isVisible: current.isVisible,
            openInNewTab: current.openInNewTab,
          },
        });
        await tx
          .update(navigationItems)
          .set({
            label: String(snap.label ?? current.label),
            url: String(snap.url ?? current.url),
            menuType: String(snap.menuType ?? current.menuType),
            imageUrl: (snap.imageUrl as string | null) ?? null,
            city: (snap.city as string | null) ?? null,
            sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : current.sortOrder,
            isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : current.isVisible,
            openInNewTab: typeof snap.openInNewTab === "boolean" ? snap.openInNewTab : current.openInNewTab,
            updatedAt: new Date(),
          })
          .where(eq(navigationItems.id, current.id));
      } else {
        await tx.insert(navigationItems).values({
          location: String(snap.location ?? "header"),
          parentId: null,
          pageId: null,
          label: String(snap.label ?? "Restored Link"),
          url: String(snap.url ?? "/"),
          menuType: String(snap.menuType ?? "link"),
          imageUrl: (snap.imageUrl as string | null) ?? null,
          city: (snap.city as string | null) ?? null,
          sortOrder: typeof snap.sortOrder === "number" ? snap.sortOrder : 0,
          isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : true,
          openInNewTab: typeof snap.openInNewTab === "boolean" ? snap.openInNewTab : false,
        });
      }
    } else if (entry.entityType === "cms_page") {
      const targetId = entry.entityId;
      const [current] = targetId
        ? await tx.select().from(cmsPages).where(eq(cmsPages.id, targetId)).limit(1)
        : [];
      if (current) {
        await archiveSnapshot(tx, {
          actor,
          entityType: "cms_page",
          entityId: current.id,
          entityKey: current.slug,
          label: `Page "${current.title}" before restore`,
          action: "updated",
          snapshot: {
            id: current.id,
            title: current.title,
            slug: current.slug,
            url: current.url,
            description: current.description,
            isSystem: current.isSystem,
            isVisible: current.isVisible,
          },
        });
        await tx
          .update(cmsPages)
          .set({
            title: String(snap.title ?? current.title),
            url: String(snap.url ?? current.url),
            description: String(snap.description ?? current.description),
            isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : current.isVisible,
            updatedAt: new Date(),
          })
          .where(eq(cmsPages.id, current.id));
      } else {
        await tx.insert(cmsPages).values({
          title: String(snap.title ?? "Restored Page"),
          slug: String(snap.slug ?? `restored-${Date.now()}`),
          url: String(snap.url ?? "/"),
          description: String(snap.description ?? ""),
          isSystem: false,
          isVisible: typeof snap.isVisible === "boolean" ? snap.isVisible : true,
        });
      }
    }
  });

  revalidateWebsite();
}

export async function deleteArchiveForever(
  actor: AuthActor,
  archiveId: string,
): Promise<void> {
  requirePermission(actor, PERMISSIONS.cmsDeleteForever);
  const db = getDatabase();
  const [deleted] = await db
    .delete(cmsArchives)
    .where(eq(cmsArchives.id, archiveId))
    .returning({ id: cmsArchives.id });
  if (!deleted) throw new NotFoundError("Archive snapshot not found.");
}

// Lock and verify the whole page before changing positions so concurrent edits cannot interleave.
export async function movePageSection(
  actor: AuthActor,
  input: { pageKey: string; ids: string[]; index: number; direction: number },
) {
  requirePermission(actor, PERMISSIONS.cmsManage);
  const { pageKey, ids, index, direction } = input;
  const destination = index + direction;
  if (pageKey === "banner" || !ids[index] || !ids[destination] || !Number.isInteger(direction) || direction === 0) {
    throw new BadRequestError("Choose two different positions on one page.");
  }
  await getDatabase().transaction(async (tx) => {
    const rows = await tx.select().from(siteSections)
      .where(eq(siteSections.pageKey, pageKey))
      .orderBy(asc(siteSections.sortOrder), asc(siteSections.id)).for("update");
    if (rows.length !== ids.length || rows.some((row, i) => row.id !== ids[i])) {
      throw new ConflictError("This layout changed. Refresh the list and try again.");
    }
    // Insert at the requested rank while retaining the relative order of all other sections.
    const [moving] = rows.splice(index, 1);
    rows.splice(destination, 0, moving);
    for (const [position, row] of rows.entries()) {
      if (position === row.sortOrder) continue;
      const { id, sectionKey, title, description, content, sortOrder, isVisible } = row;
      await archiveSnapshot(tx, {
        actor, entityType: "site_section", entityId: id, entityKey: pageKey + "/" + sectionKey,
        label: "Section order before moving " + title, action: "updated",
        snapshot: { id, pageKey, sectionKey, title, description, content, sortOrder, isVisible },
      });
      await tx.update(siteSections).set({
        sortOrder: position, updatedAt: new Date(), updatedById: actor.id, updatedByName: actor.name,
      }).where(eq(siteSections.id, id));
    }
  });
  revalidateWebsite();
}
