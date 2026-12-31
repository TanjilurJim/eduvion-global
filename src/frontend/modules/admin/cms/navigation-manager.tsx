"use client";

import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { CmsPageDTO, NavItemNode } from "@/modules/cms/types";
import {
  Badge,
  Button,
  Checkbox,
  Confirm,
  Directory,
  Editor,
  Input,
  useEditor,
} from "../admin-ui";
import { useAdminAuth } from "../auth-context";
import { MediaUploadField } from "./media-upload-field";

interface FlattenedRow {
  item: NavItemNode;
  depth: number;
}

function flattenTree(nodes: NavItemNode[], depth = 0): FlattenedRow[] {
  const result: FlattenedRow[] = [];
  for (const node of nodes) {
    result.push({ item: node, depth });
    if (node.children.length > 0) {
      result.push(...flattenTree(node.children, depth + 1));
    }
  }
  return result;
}

export function NavigationManager() {
  const editor = useEditor();
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");

  const [tree, setTree] = useState<NavItemNode[]>([]);
  const [flat, setFlat] = useState<NavItemNode[]>([]);
  const [pages, setPages] = useState<CmsPageDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("/");
  const [parentId, setParentId] = useState<string>("");
  const [pageId, setPageId] = useState<string>("");
  const [menuType, setMenuType] = useState<"link" | "dropdown" | "mega_destinations">("link");
  const [imageUrl, setImageUrl] = useState("");
  const [city, setCity] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [openInNewTab, setOpenInNewTab] = useState(false);

  const load = useCallback(async () => {
    const [navRes, pagesRes] = await Promise.all([
      apiFetch<{ data: { flat: NavItemNode[]; tree: NavItemNode[] } }>(
        "/api/admin/cms/navigation?location=header",
      ),
      apiFetch<{ data: CmsPageDTO[] }>("/api/admin/cms/pages"),
    ]);
    return { nav: navRes.data, pages: pagesRes.data };
  }, [apiFetch]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await load();
      setFlat(data.nav.flat);
      setTree(data.nav.tree);
      setPages(data.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load navbar.");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) {
          setFlat(data.nav.flat);
          setTree(data.nav.tree);
          setPages(data.pages);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load navbar.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  const rows = useMemo(() => {
    const ordered = flattenTree(tree);
    if (!editor.filter) return ordered;
    return ordered.filter(({ item }) =>
      `${item.label} ${item.url} ${item.city ?? ""}`
        .toLowerCase()
        .includes(editor.filter),
    );
  }, [tree, editor.filter]);

  function resetForm() {
    editor.setOpen(false);
    setError(null);
    setEditingId(null);
    setLabel("");
    setUrl("/");
    setParentId("");
    setPageId("");
    setMenuType("link");
    setImageUrl("");
    setCity("");
    setSortOrder(0);
    setIsVisible(true);
    setOpenInNewTab(false);
  }

  function startCreate(defaultParentId = "") {
    resetForm();
    setParentId(defaultParentId);
    setSortOrder(
      flat.filter((i) => (i.parentId ?? "") === defaultParentId).length,
    );
    editor.show();
  }

  function startEdit(item: NavItemNode) {
    setEditingId(item.id);
    setLabel(item.label);
    setUrl(item.url);
    setParentId(item.parentId ?? "");
    setPageId(item.pageId ?? "");
    setMenuType(item.menuType);
    setImageUrl(item.imageUrl ?? "");
    setCity(item.city ?? "");
    setSortOrder(item.sortOrder);
    setIsVisible(item.isVisible);
    setOpenInNewTab(item.openInNewTab);
    setError(null);
    editor.show();
  }

  function handleSelectPage(selectedId: string) {
    setPageId(selectedId);
    const match = pages.find((p) => p.id === selectedId);
    if (match) {
      if (!label) setLabel(match.title);
      setUrl(match.url);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      location: "header",
      parentId: parentId || null,
      pageId: pageId || null,
      label,
      url,
      menuType,
      imageUrl: imageUrl.trim() || null,
      city: city.trim() || null,
      sortOrder: Number(sortOrder) || 0,
      isVisible,
      openInNewTab,
    };
    try {
      if (editingId) {
        await apiFetch(`/api/admin/cms/navigation/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/admin/cms/navigation", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save menu item.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility(item: NavItemNode) {
    try {
      await apiFetch(`/api/admin/cms/navigation/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isVisible: !item.isVisible }),
      });
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update visibility.");
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/admin/cms/navigation/${id}`, { method: "DELETE" });
    await reload();
  }

  const parentCandidates = flat.filter((i) => i.id !== editingId);

  return (
    <>
      <Directory
        title="Navigation Items"
        description="Build nested menus (Parent → Child → Grandchild). Hide items, reorder them, or link any page from the Pages Registry."
        create={canManage ? () => startCreate("") : undefined}
        query={editor.query}
        search={editor.search}
        columns={["Item", "URL", "Type", "Status", "Actions"]}
        count={rows.length}
        loading={loading}
        error={editor.open ? null : error}
        retry={reload}
      >
        {rows.map(({ item, depth }) => (
          <tr key={item.id}>
            <td>
              <div
                style={{
                  paddingLeft: depth * 22,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {depth > 0 && (
                  <span style={{ color: "var(--sub)" }} aria-hidden="true">
                    {"↳".repeat(Math.min(depth, 3))}
                  </span>
                )}
                <div>
                  <strong>{item.label}</strong>
                  {item.city && <p>{item.city}</p>}
                </div>
              </div>
            </td>
            <td data-label="URL">
              <code>{item.url}</code>
            </td>
            <td data-label="Type">
              <Badge>
                {item.menuType === "mega_destinations"
                  ? "Mega menu"
                  : item.menuType === "dropdown"
                    ? "Dropdown"
                    : "Link"}
              </Badge>
            </td>
            <td data-label="Status">
              <Badge className={item.isVisible ? "active" : "inactive"}>
                {item.isVisible ? "Visible" : "Hidden"}
              </Badge>
            </td>
            <td>
              <div className="eg-actions">
                {canManage && (
                  <>
                    <Button
                      className="icon"
                      title="Add child item"
                      aria-label={`Add child under ${item.label}`}
                      onClick={() => startCreate(item.id)}
                    >
                      <Plus />
                    </Button>
                    <Button
                      className="icon"
                      title={item.isVisible ? "Hide item" : "Show item"}
                      aria-label={`${item.isVisible ? "Hide" : "Show"} ${item.label}`}
                      onClick={() => toggleVisibility(item)}
                    >
                      {item.isVisible ? <Eye /> : <EyeOff />}
                    </Button>
                    <Button
                      className="icon"
                      title="Edit item"
                      aria-label={`Edit ${item.label}`}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil />
                    </Button>
                    <Confirm
                      name={item.label}
                      onConfirm={() => handleDelete(item.id)}
                    />
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Directory>

      <Editor
        editor={editor}
        title={editingId ? "Edit menu item" : "Add menu item"}
        description="Nest under any parent to create multi-level menus. Updates archive the previous item first."
        close={resetForm}
        submit={handleSubmit}
        saving={saving}
        error={error}
      >
        <label>
          Pick from Pages Registry (optional)
          <select
            data-slot="input"
            value={pageId}
            onChange={(e) => handleSelectPage(e.target.value)}
          >
            <option value="">Custom link / manual URL</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.url}){!p.isVisible ? " [Hidden page]" : ""}
              </option>
            ))}
          </select>
        </label>

        <label>
          Label
          <Input
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Events"
          />
        </label>

        <label>
          URL
          <Input
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/events or https://..."
          />
        </label>

        <label>
          Parent item (for Child / Grandchild nesting)
          <select
            data-slot="input"
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
          >
            <option value="">Top-level navbar item</option>
            {parentCandidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.label} ({candidate.url})
              </option>
            ))}
          </select>
        </label>

        <label>
          Menu display type
          <select
            data-slot="input"
            value={menuType}
            onChange={(e) =>
              setMenuType(
                e.target.value as "link" | "dropdown" | "mega_destinations",
              )
            }
          >
            <option value="link">Standard link</option>
            <option value="dropdown">Dropdown (supports nested children)</option>
            <option value="mega_destinations">Destinations photo mega-menu</option>
          </select>
        </label>

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Sort order
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </label>
          <label>
            City subtitle (optional)
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Sydney"
            />
          </label>
        </div>

        <MediaUploadField
          label="Preview image (optional, shown inside menu items)"
          value={imageUrl}
          onChange={setImageUrl}
          category="navigation"
          guidance="Landscape thumbnail, 400 × 300 px WebP/JPG."
        />

        <label className="eg-choice">
          <Checkbox
            checked={isVisible}
            onCheckedChange={(checked: boolean | "indeterminate") => setIsVisible(checked === true)}
          />
          Visible in public navbar
        </label>

        <label className="eg-choice">
          <Checkbox
            checked={openInNewTab}
            onCheckedChange={(checked: boolean | "indeterminate") => setOpenInNewTab(checked === true)}
          />
          Open link in a new tab
        </label>
      </Editor>
    </>
  );
}
