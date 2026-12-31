import type { NavItemNode } from "./types";

export interface FlatNavItem {
  id: string;
  location: string;
  parentId: string | null;
  pageId: string | null;
  label: string;
  url: string;
  menuType: string;
  imageUrl: string | null;
  city: string | null;
  sortOrder: number;
  isVisible: boolean;
  openInNewTab: boolean;
}

export function buildNavTree(
  items: readonly FlatNavItem[],
  options: { onlyVisible?: boolean } = {},
): NavItemNode[] {
  const source = options.onlyVisible
    ? items.filter((item) => item.isVisible)
    : items;

  const nodeMap = new Map<string, NavItemNode>();
  for (const item of source) {
    nodeMap.set(item.id, {
      id: item.id,
      location: item.location,
      parentId: item.parentId,
      pageId: item.pageId,
      label: item.label,
      url: item.url,
      menuType:
        item.menuType === "dropdown" || item.menuType === "mega_destinations"
          ? item.menuType
          : "link",
      imageUrl: item.imageUrl,
      city: item.city,
      sortOrder: item.sortOrder,
      isVisible: item.isVisible,
      openInNewTab: item.openInNewTab,
      children: [],
    });
  }

  const roots: NavItemNode[] = [];
  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId) && node.parentId !== node.id) {
      nodeMap.get(node.parentId)!.children.push(node);
    } else if (!node.parentId || !options.onlyVisible) {
      // On public site, orphaned items whose parent is hidden are excluded cleanly.
      roots.push(node);
    }
  }

  const sortRecursive = (nodes: NavItemNode[]) => {
    nodes.sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
    for (const node of nodes) {
      if (node.children.length > 0) sortRecursive(node.children);
    }
  };

  sortRecursive(roots);
  return roots;
}

export function wouldCreateNavCycle(
  items: ReadonlyArray<{ id: string; parentId: string | null }>,
  itemId: string,
  candidateParentId: string | null,
): boolean {
  if (!candidateParentId) return false;
  if (candidateParentId === itemId) return true;

  const parentMap = new Map<string, string | null>();
  for (const item of items) parentMap.set(item.id, item.parentId);

  const visited = new Set<string>([itemId]);
  let cursor: string | null | undefined = candidateParentId;
  while (cursor) {
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    cursor = parentMap.get(cursor) ?? null;
  }
  return false;
}
