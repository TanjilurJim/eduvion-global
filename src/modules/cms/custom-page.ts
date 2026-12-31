import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { publicBlock } from "./page-block";
import { getDatabase } from "@/infrastructure/database";
import { cmsPages, siteSections } from "./schema";

// Read the current publication flag per request so new and withdrawn pages need no rebuild.
export async function getPublishedPage(path: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path) || ["admin", "api"].includes(path)) return null;
  const db = getDatabase();
  const [page] = await db.select({
    title: cmsPages.title, description: cmsPages.description, slug: cmsPages.slug,
  }).from(cmsPages).where(and(
    eq(cmsPages.url, "/" + path), eq(cmsPages.isSystem, false), eq(cmsPages.isVisible, true),
  )).limit(1);
  if (!page) return null;

  // Resolve sections by the stored page key, independently of the URL used in the navbar.
  const rows = await db.select({
    id: siteSections.id, key: siteSections.sectionKey, content: siteSections.content,
  }).from(siteSections).where(and(
    eq(siteSections.pageKey, page.slug), eq(siteSections.isVisible, true),
  )).orderBy(asc(siteSections.sortOrder), asc(siteSections.id));

  return { ...page, blocks: rows.map(publicBlock).filter((block) => block !== null) };
}
