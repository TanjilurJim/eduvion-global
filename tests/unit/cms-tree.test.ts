import { describe, expect, it } from "vitest";
import { buildNavTree, wouldCreateNavCycle, type FlatNavItem } from "@/modules/cms/tree";

function makeItem(overrides: Partial<FlatNavItem> & { id: string; label: string }): FlatNavItem {
  return {
    location: "header",
    parentId: null,
    pageId: null,
    url: `/${overrides.id}`,
    menuType: "link",
    imageUrl: null,
    city: null,
    sortOrder: 0,
    isVisible: true,
    openInNewTab: false,
    ...overrides,
  };
}

describe("CMS navigation tree", () => {
  it("builds multi-level nested trees (parent -> child -> grandchild) sorted by sortOrder", () => {
    const items = [
      makeItem({ id: "grandchild", label: "Scholarships FAQ", parentId: "child", sortOrder: 0 }),
      makeItem({ id: "services", label: "Services", sortOrder: 2 }),
      makeItem({ id: "about", label: "About", menuType: "dropdown", sortOrder: 1 }),
      makeItem({ id: "child", label: "Funding", parentId: "about", sortOrder: 0 }),
    ];

    const tree = buildNavTree(items);
    expect(tree.map((i) => i.id)).toEqual(["about", "services"]);
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0].id).toBe("child");
    expect(tree[0].children[0].children[0].id).toBe("grandchild");
  });

  it("hides hidden parents and excludes their descendants on public site", () => {
    const items = [
      makeItem({ id: "parent", label: "Hidden", isVisible: false }),
      makeItem({ id: "child", label: "Child", parentId: "parent", isVisible: true }),
      makeItem({ id: "visible", label: "Visible", isVisible: true }),
    ];

    const publicTree = buildNavTree(items, { onlyVisible: true });
    expect(publicTree.map((i) => i.id)).toEqual(["visible"]);
  });

  it("detects self-nesting and descendant cycles", () => {
    const items = [
      { id: "a", parentId: null },
      { id: "b", parentId: "a" },
      { id: "c", parentId: "b" },
    ];

    expect(wouldCreateNavCycle(items, "a", "a")).toBe(true);
    expect(wouldCreateNavCycle(items, "a", "c")).toBe(true);
    expect(wouldCreateNavCycle(items, "a", "b")).toBe(true);
    expect(wouldCreateNavCycle(items, "c", "a")).toBe(false);
    expect(wouldCreateNavCycle(items, "c", null)).toBe(false);
  });
});
