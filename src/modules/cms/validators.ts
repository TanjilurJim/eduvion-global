import { z } from "zod";

const SAFE_URL_MESSAGE =
  "URL must start with '/', '#', 'https://', 'http://', 'mailto:', or 'tel:'.";

export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return ["https:", "http:", "mailto:", "tel:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export const safeUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required.")
  .max(500)
  .refine(isSafeUrl, { message: SAFE_URL_MESSAGE });

export const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => val === "" || isSafeUrl(val), { message: SAFE_URL_MESSAGE });

export const brandingSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(200),
  logoLightUrl: safeUrlSchema,
  logoDarkUrl: safeUrlSchema,
  faviconUrl: safeUrlSchema,
  loaderUrl: optionalSafeUrlSchema,
  loaderEnabled: z.boolean(),
});

export const headerCtaSettingsSchema = z.object({
  label: z.string().trim().min(1).max(80),
  url: safeUrlSchema,
  isVisible: z.boolean(),
});

export const officeContactSettingsSchema = z.object({
  officeName: z.string().trim().min(1).max(120),
  addressLines: z.array(z.string().trim().min(1).max(160)).min(1).max(8),
  hotlineDisplay: z.string().trim().min(1).max(60),
  hotlineHref: safeUrlSchema,
  whatsappNumber: z.string().trim().min(5).max(30),
  email: z.string().trim().email().max(255),
  websiteDisplay: z.string().trim().min(1).max(160),
  websiteHref: safeUrlSchema,
  facebookLabel: z.string().trim().max(160),
  facebookHref: safeUrlSchema,
  instagramLabel: z.string().trim().max(160),
  instagramHref: safeUrlSchema,
});

export const footerSettingsSchema = z.object({
  ctaEyebrow: z.string().trim().min(1).max(120),
  ctaHeading: z.string().trim().min(1).max(160),
  ctaButtonLabel: z.string().trim().min(1).max(80),
  newsletterHeading: z.string().trim().min(1).max(120),
  newsletterDescription: z.string().trim().min(1).max(300),
});

export const SETTING_SCHEMAS = {
  branding: brandingSettingsSchema,
  header_cta: headerCtaSettingsSchema,
  office_contact: officeContactSettingsSchema,
  footer: footerSettingsSchema,
} as const;

export type SiteSettingKey = keyof typeof SETTING_SCHEMAS;

export const createPageSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens."),
  url: safeUrlSchema,
  description: z.string().trim().max(300).optional().default(""),
  isVisible: z.boolean().optional().default(true),
  hasBanner: z.boolean().optional().default(true),
});

export const updatePageSchema = createPageSchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: "Provide at least one field to update." },
);

export const navMenuTypeSchema = z.enum(["link", "dropdown", "mega_destinations"]);

export const createNavItemSchema = z.object({
  location: z.enum(["header", "footer"]).optional().default("header"),
  parentId: z.string().uuid().nullable().optional().default(null),
  pageId: z.string().uuid().nullable().optional().default(null),
  label: z.string().trim().min(1).max(120),
  url: safeUrlSchema,
  menuType: navMenuTypeSchema.optional().default("link"),
  imageUrl: optionalSafeUrlSchema.nullable().optional().default(null),
  city: z.string().trim().max(120).nullable().optional().default(null),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
  isVisible: z.boolean().optional().default(true),
  openInNewTab: z.boolean().optional().default(false),
});

export const updateNavItemSchema = createNavItemSchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: "Provide at least one field to update." },
);

export const createHeroSlideSchema = z.object({
  country: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  imageUrl: safeUrlSchema,
  altText: z.string().trim().max(255).optional().default(""),
  routePath: z.string().trim().max(2000).optional().default(""),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const updateHeroSlideSchema = createHeroSlideSchema.partial().refine(
  (v) => Object.keys(v).length > 0,
  { message: "Provide at least one field to update." },
);

export const createSectionSchema = z.object({
  pageKey: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Page key must use lowercase letters, numbers, and hyphens."),
  sectionKey: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:[_-][a-z0-9]+)*$/, "Section key must use lowercase letters, numbers, dashes, or underscores."),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(300).optional().default(""),
  content: z.record(z.string(), z.unknown()),
  isVisible: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const updateSectionSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(300).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;

export const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_FAVICON_BYTES = 512 * 1024; // 512 KB
export const MAX_LOADER_BYTES = 2 * 1024 * 1024; // 2 MB
