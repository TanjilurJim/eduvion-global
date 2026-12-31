import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

// Store binary media bytes safely in PostgreSQL so uploads survive container rebuilds.
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const cmsPages = pgTable(
  "cms_pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 160 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
    url: varchar("url", { length: 255 }).notNull(),
    description: varchar("description", { length: 300 }).notNull().default(""),
    isSystem: boolean("is_system").notNull().default(false),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("cms_pages_slug_unique").on(table.slug),
    uniqueIndex("cms_pages_url_unique").on(table.url),
  ],
);

export const navigationItems = pgTable(
  "navigation_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    location: varchar("location", { length: 40 }).notNull().default("header"),
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => navigationItems.id,
      { onDelete: "cascade" },
    ),
    pageId: uuid("page_id").references(() => cmsPages.id, {
      onDelete: "set null",
    }),
    label: varchar("label", { length: 120 }).notNull(),
    url: varchar("url", { length: 500 }).notNull(),
    menuType: varchar("menu_type", { length: 30 }).notNull().default("link"),
    imageUrl: varchar("image_url", { length: 500 }),
    city: varchar("city", { length: 120 }),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    openInNewTab: boolean("open_in_new_tab").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("navigation_items_location_order_idx").on(
      table.location,
      table.sortOrder,
    ),
    index("navigation_items_parent_id_idx").on(table.parentId),
  ],
);

export const siteSettings = pgTable(
  "site_settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: varchar("key", { length: 80 }).notNull(),
    value: jsonb("value").$type<Record<string, unknown>>().notNull(),
    updatedById: uuid("updated_by_id"),
    updatedByName: varchar("updated_by_name", { length: 160 }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("site_settings_key_unique").on(table.key)],
);

export const heroSlides = pgTable(
  "hero_slides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    country: varchar("country", { length: 100 }).notNull(),
    city: varchar("city", { length: 100 }).notNull(),
    imageUrl: varchar("image_url", { length: 500 }).notNull(),
    altText: varchar("alt_text", { length: 255 }).notNull().default(""),
    routePath: text("route_path").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("hero_slides_sort_order_idx").on(table.sortOrder)],
);

export const siteSections = pgTable(
  "site_sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pageKey: varchar("page_key", { length: 80 }).notNull(),
    sectionKey: varchar("section_key", { length: 120 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    description: varchar("description", { length: 300 }).notNull().default(""),
    content: jsonb("content").$type<Record<string, unknown>>().notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    updatedById: uuid("updated_by_id"),
    updatedByName: varchar("updated_by_name", { length: 160 }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("site_sections_page_section_unique").on(
      table.pageKey,
      table.sectionKey,
    ),
    index("site_sections_page_order_idx").on(table.pageKey, table.sortOrder),
  ],
);

export const cmsMedia = pgTable(
  "cms_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    filename: varchar("filename", { length: 255 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    category: varchar("category", { length: 60 }).notNull().default("general"),
    altText: varchar("alt_text", { length: 255 }).notNull().default(""),
    data: bytea("data").notNull(),
    uploadedById: uuid("uploaded_by_id"),
    uploadedByName: varchar("uploaded_by_name", { length: 160 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("cms_media_category_idx").on(table.category)],
);

export const cmsArchives = pgTable(
  "cms_archives",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityType: varchar("entity_type", { length: 60 }).notNull(),
    entityId: uuid("entity_id"),
    entityKey: varchar("entity_key", { length: 180 }).notNull(),
    label: varchar("label", { length: 200 }).notNull(),
    action: varchar("action", { length: 40 }).notNull(),
    snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
    archivedById: uuid("archived_by_id"),
    archivedByName: varchar("archived_by_name", { length: 160 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("cms_archives_entity_created_idx").on(
      table.entityType,
      table.createdAt,
    ),
    index("cms_archives_entity_id_idx").on(table.entityId),
  ],
);
