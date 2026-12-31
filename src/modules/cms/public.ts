import "server-only";
import { asc, eq } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { getDatabase } from "@/infrastructure/database";
import {
  DEFAULT_BRANDING,
  DEFAULT_COURSES,
  DEFAULT_FAQ,
  DEFAULT_FEATURED_UNIVERSITIES,
  DEFAULT_FOOTER,
  DEFAULT_HEADER_CTA,
  DEFAULT_HERO_COPY,
  DEFAULT_HERO_SLIDES,
  DEFAULT_NAVIGATION,
  DEFAULT_OFFICE_CONTACT,
  DEFAULT_PAGE_BANNERS,
  DEFAULT_PROCESS,
  DEFAULT_SCHOLARSHIPS,
  DEFAULT_WHY_EDUVION,
  getDefaultPublicSiteData,
} from "./defaults";
import {
  cmsPages,
  heroSlides,
  navigationItems,
  siteSections,
  siteSettings,
} from "./schema";
import { buildNavTree } from "./tree";
import type {
  BrandingSettings,
  CoursesContent,
  FaqSectionContent,
  FeaturedUniversitiesContent,
  HeroCopyContent,
  PageBannerContent,
  ProcessSectionContent,
  PublicSiteData,
  ScholarshipsContent,
  WhyEduvionContent,
} from "./types";

function mergeObject<T extends object>(fallback: T, override: unknown): T {
  if (!override || typeof override !== "object" || Array.isArray(override)) {
    return fallback;
  }
  return { ...fallback, ...(override as Partial<T>) };
}

export async function getPublicBranding(): Promise<BrandingSettings> {
  "use cache";
  cacheTag("cms-site");

  if (!process.env.DATABASE_URL) return DEFAULT_BRANDING;
  try {
    const db = getDatabase();
    const [row] = await db
      .select({ value: siteSettings.value })
      .from(siteSettings)
      .where(eq(siteSettings.key, "branding"))
      .limit(1);
    return row ? mergeObject(DEFAULT_BRANDING, row.value) : DEFAULT_BRANDING;
  } catch {
    return DEFAULT_BRANDING;
  }
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  "use cache";
  cacheTag("cms-site");

  if (!process.env.DATABASE_URL) return getDefaultPublicSiteData();

  try {
    const db = getDatabase();
    const [settingsRows, navRows, slideRows, sectionRows, bannerRows, faqRows, pages] = await Promise.all([
      db.select({ key: siteSettings.key, value: siteSettings.value }).from(siteSettings),
      db
        .select()
        .from(navigationItems)
        .where(eq(navigationItems.location, "header"))
        .orderBy(asc(navigationItems.sortOrder)),
      db
        .select()
        .from(heroSlides)
        .where(eq(heroSlides.isVisible, true))
        .orderBy(asc(heroSlides.sortOrder)),
      db
        .select()
        .from(siteSections)
        .where(eq(siteSections.pageKey, "home")),
      db
        .select()
        .from(siteSections)
        .where(eq(siteSections.pageKey, "banner")),
      db
        .select()
        .from(siteSections)
        .where(eq(siteSections.sectionKey, "faq")),
      db.select({ id: cmsPages.id, slug: cmsPages.slug, url: cmsPages.url, visible: cmsPages.isVisible }).from(cmsPages),
    ]);

    // Only expose content attached to published CMS pages through the shared client provider.
    const published = new Set(pages.filter((page) => page.visible).map((page) => page.slug));
    const byId = new Map(pages.map((page) => [page.id, page]));
    const byUrl = new Map(pages.map((page) => [page.url, page]));
    const settingsByKey = new Map(settingsRows.map((r) => [r.key, r.value]));
    const sectionsByKey = new Map(sectionRows.map((r) => [r.sectionKey, r.content]));
    const pageFaqs: Record<string, FaqSectionContent> = {
      home: DEFAULT_FAQ,
      faq: DEFAULT_FAQ,
    };
    const pageSectionMeta: PublicSiteData["pageSectionMeta"] = [];
    for (const row of faqRows) {
      if (row.pageKey === "banner" || !published.has(row.pageKey)) continue;
      pageSectionMeta.push({
        pageKey: row.pageKey,
        sectionKey: row.sectionKey,
        sortOrder: row.sortOrder,
        isVisible: row.isVisible,
      });
      if (row.isVisible) {
        pageFaqs[row.pageKey] = mergeObject(DEFAULT_FAQ, row.content) as FaqSectionContent;
      } else {
        delete pageFaqs[row.pageKey];
      }
    }
    const mergedBanners: Record<string, PageBannerContent> = { ...DEFAULT_PAGE_BANNERS };
    for (const row of bannerRows) {
      if (!row.isVisible || !published.has(row.sectionKey)) continue;
      const base = DEFAULT_PAGE_BANNERS[row.sectionKey];
      if (base) {
        mergedBanners[row.sectionKey] = mergeObject(base, row.content);
      } else if (row.content && typeof row.content === "object") {
        mergedBanners[row.sectionKey] = row.content as unknown as PageBannerContent;
      }
    }

    // Follow linked page URLs on rename and suppress unpublished links independently of menu visibility.
    const links = navRows.map((item) => {
      const linked = item.pageId ? byId.get(item.pageId) : byUrl.get(item.url);
      return linked ? { ...item, url: linked.url, isVisible: item.isVisible && linked.visible } : item;
    });
    const tree = links.length > 0 ? buildNavTree(links, { onlyVisible: true }) : DEFAULT_NAVIGATION;

    return {
      branding: mergeObject(DEFAULT_BRANDING, settingsByKey.get("branding")),
      headerCta: mergeObject(DEFAULT_HEADER_CTA, settingsByKey.get("header_cta")),
      officeContact: mergeObject(DEFAULT_OFFICE_CONTACT, settingsByKey.get("office_contact")),
      footer: mergeObject(DEFAULT_FOOTER, settingsByKey.get("footer")),
      navigation: tree,
      heroSlides:
        slideRows.length > 0
          ? slideRows.map((s) => ({
              id: s.id,
              country: s.country,
              city: s.city,
              imageUrl: s.imageUrl,
              altText: s.altText,
              routePath: s.routePath,
              sortOrder: s.sortOrder,
              isVisible: s.isVisible,
            }))
          : DEFAULT_HERO_SLIDES,
      heroCopy: mergeObject(DEFAULT_HERO_COPY, sectionsByKey.get("hero_copy")) as HeroCopyContent,
      featuredUniversities: mergeObject(
        DEFAULT_FEATURED_UNIVERSITIES,
        sectionsByKey.get("featured_universities"),
      ) as FeaturedUniversitiesContent,
      whyEduvion: mergeObject(DEFAULT_WHY_EDUVION, sectionsByKey.get("why_eduvion")) as WhyEduvionContent,
      courses: mergeObject(DEFAULT_COURSES, sectionsByKey.get("courses")) as CoursesContent,
      scholarships: mergeObject(DEFAULT_SCHOLARSHIPS, sectionsByKey.get("scholarships")) as ScholarshipsContent,
      process: mergeObject(DEFAULT_PROCESS, sectionsByKey.get("application_process")) as ProcessSectionContent,
      faq: mergeObject(DEFAULT_FAQ, sectionsByKey.get("faq")) as FaqSectionContent,
      pageFaqs,
      pageSectionMeta,
      pageBanners: mergedBanners,
    };
  } catch {
    return getDefaultPublicSiteData();
  }
}
