"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, Copy, GripVertical, Pencil, Plus } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DEFAULT_FAQ } from "@/modules/cms/defaults";
import type { CmsPageDTO, SiteSectionDTO } from "@/modules/cms/types";
import { Badge, Button, Checkbox, Directory, Input, useEditor } from "../admin-ui";
import { useAdminAuth } from "../auth-context";
import { SectionFormFields } from "./section-form-fields";
import { LayoutPreview } from "./layout-preview";
import { SectionPreview } from "./section-preview";

interface SettingEntry {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updatedByName: string | null;
  updatedAt: string;
}

const PAGE_LABELS: Record<string, string> = {
  home: "Home Page",
  faq: "FAQ Page",
  global: "Global (Footer & Contact)",
  about: "About Us",
  services: "Services",
  destinations: "Destinations",
  contact: "Contact",
};

function labelForPage(key: string, pages: CmsPageDTO[]): string {
  if (PAGE_LABELS[key]) return PAGE_LABELS[key];
  const found = pages.find((p) => p.slug === key);
  return found ? found.title : key.charAt(0).toUpperCase() + key.slice(1);
}

// Use an explicit URL for editing so the cached directory cannot reopen a stale editor.
export function SectionsManager() {
  const params = useSearchParams();
  const pageKey = params.get("page") || "all";
  return <SectionDirectory key={pageKey} activePage={pageKey} editId={params.get("edit")} />;
}

// Keep filters in the directory while loading a selected section by its persisted ID.
function SectionDirectory({activePage, editId}: { activePage: string; editId: string | null }) {
  const router = useRouter();
  const base = "/admin/site-settings/sections";
  const directory = activePage === "all" ? base : base + "?page=" + encodeURIComponent(activePage);
  const [fullPage, setFullPage] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [creating, setCreating] = useState(false);
  const editor = useEditor();
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");

  const [sections, setSections] = useState<SiteSectionDTO[]>([]);
  const [settings, setSettings] = useState<SettingEntry[]>([]);
  const [pages, setPages] = useState<CmsPageDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "visible" | "hidden">("all");
  const [sortBy, setSortBy] = useState<"order" | "title">("order");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [draft, setEditing] = useState<{
    kind: "section" | "setting";
    id: string;
    pageKey: string;
    sectionKey: string;
    title: string;
    description: string;
    isVisible: boolean;
    content: Record<string, unknown>;
  } | null>(null);

  const [addingFaqPage, setAddingFaqPage] = useState<string>(activePage === "all" ? "" : activePage);

  const load = useCallback(async () => {
    const [secRes, setRes, pagesRes] = await Promise.all([
      apiFetch<{ data: SiteSectionDTO[] }>("/api/admin/cms/sections"),
      apiFetch<{ data: SettingEntry[] }>("/api/admin/cms/settings"),
      apiFetch<{ data: CmsPageDTO[] }>("/api/admin/cms/pages"),
    ]);
    return {
      sections: secRes.data,
      settings: setRes.data.filter((s) =>
        ["office_contact", "footer"].includes(s.key),
      ),
      pages: pagesRes.data,
    };
  }, [apiFetch]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await load();
      setSections(data.sections);
      setSettings(data.settings);
      setPages(data.pages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load sections.",
      );
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) {
          setSections(data.sections);
          setSettings(data.settings);
          setPages(data.pages);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load sections.",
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

  const allRows = useMemo(() => {
    return [
      ...sections.filter(s => s.pageKey !== "banner").map((s) => ({
        kind: "section" as const,
        id: s.id,
        pageKey: s.pageKey,
        sectionKey: s.sectionKey,
        title: s.title,
        description: s.description,
        isVisible: s.isVisible,
        sortOrder: s.sortOrder,
        updatedByName: s.updatedByName ?? null,
        content: s.content,
      })),
      ...settings.map((st) => ({
        kind: "setting" as const,
        id: st.id,
        pageKey: "global",
        sectionKey: st.key,
        title:
          st.key === "office_contact"
            ? "Office & Contact Details"
            : "Footer & Newsletter",
        description:
          st.key === "office_contact"
            ? "Address, phone, WhatsApp, email, and social links."
            : "Footer call-to-action and newsletter text.",
        isVisible: true,
        sortOrder: st.key === "footer" ? 0 : 1,
        updatedByName: st.updatedByName,
        content: st.value,
      })),
    ];
  }, [sections, settings]);

  // Derive the selected record from the current route, including a direct editor reload.
  const selected = canManage && editId ? allRows.find((row) => row.id === editId) : null;
  const editing = selected && draft?.id === selected.id ? draft : selected;
  const eligible = pages.filter((page) => /^\/(?!\/)[^?#]*$/.test(page.url));
  const custom = eligible.find((page) => page.slug === activePage && !page.isSystem && /^\/[a-z0-9-]+$/.test(page.url));

  const editorPage = eligible.find(p => p.slug === editing?.pageKey && !p.isSystem && /^\/[a-z0-9-]+$/.test(p.url));

  // A page with no existing sections must still be selectable.
  const pageKeys = useMemo(() => {
    const keys = new Set<string>(allRows.map((r) => r.pageKey));
    for (const page of pages) if (/^\/(?!\/)[^?#]*$/.test(page.url)) keys.add(page.slug);
    return ["all", ...Array.from(keys)];
  }, [allRows, pages]);

  const visibleRows = useMemo(() => {
    const filtered = allRows.filter((row) => {
      if (activePage !== "all" && row.pageKey !== activePage) return false;
      if (statusFilter === "visible" && !row.isVisible) return false;
      if (statusFilter === "hidden" && row.isVisible) return false;
      if (!editor.filter) return true;
      return `${row.title} ${row.pageKey} ${row.sectionKey} ${row.description}`
        .toLowerCase()
        .includes(editor.filter);
    });
    return [...filtered].sort((a, b) =>
      sortBy === "title"
        ? a.title.localeCompare(b.title)
        : a.pageKey.localeCompare(b.pageKey) || a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
    );
  }, [allRows, activePage, statusFilter, sortBy, editor.filter]);

  // Only complete custom layouts match the sequence the public renderer uses.
  const canOrder = canManage && !!custom && !editor.filter && statusFilter === "all" && sortBy === "order";
  const [dragId, setDragId] = useState("");
  const [targetId, setTargetId] = useState("");

  // Send one ordered page snapshot so each move succeeds or fails as a whole.
  async function moveSection(rowId: string, direction: number) {
    if (saving || !direction || !canOrder) return;
    const ids = visibleRows.map((row) => row.id);
    setSaving(true);
    setError(null);
    try {
      await apiFetch("/api/admin/cms/sections", {
        method: "PATCH",
        body: JSON.stringify({ pageKey: activePage, ids, index: ids.indexOf(rowId), direction }),
      });
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to move section.");
    } finally {
      setSaving(false);
    }
  }

  // Start repeated text blocks hidden so placeholder copy never reaches the live website.
  async function addText(source?: Pick<SiteSectionDTO, "title" | "description" | "content">) {
    if (!custom || creating) return;
    setCreating(true);
    setError(null);
    try {
      const order = Math.max(-1, ...sections.filter((s) => s.pageKey === activePage).map((s) => s.sortOrder));
      const result = await apiFetch<{data: SiteSectionDTO}>("/api/admin/cms/sections", {
        method: "POST",
        body: JSON.stringify({pageKey: activePage, sectionKey: "text-" + crypto.randomUUID(),
          // Duplicates have independent IDs and remain hidden until reviewed.
          title: source ? ("Copy of " + source.title).slice(0,160) : "Text section",
          description: source?.description, content: source?.content ?? { heading: "", body: "" }, isVisible: false,
          sortOrder: Math.min(9999, order + 1) }),
      });
      setSections((current) => [...current, result.data]);
      router.push(directory + "&edit=" + result.data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create section.");
    } finally {
      setCreating(false);
    }
  }

  // Keep sample answers private until the editor explicitly enables the section.
  async function handleAddFaqToPage() {
    if (!addingFaqPage || creating) return;
    setCreating(true);
    setError(null);
    try {
      const result = await apiFetch<{data: SiteSectionDTO}>("/api/admin/cms/sections", {
        method: "POST",
        body: JSON.stringify({
          pageKey: addingFaqPage,
          sectionKey: "faq",
          title: `${labelForPage(addingFaqPage, pages)} FAQ`,
          description: `Frequently asked questions displayed on ${labelForPage(addingFaqPage, pages)}.`,
          content: DEFAULT_FAQ,
          isVisible: false,
          sortOrder: 99,
        }),
      });
      setSections(current => [...current, result.data]);
      router.push(base + "?page=" + encodeURIComponent(addingFaqPage) + "&edit=" + result.data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add FAQ section.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      if (editing.kind === "section") {
        const res = await apiFetch<{ data: SiteSectionDTO }>(
          `/api/admin/cms/sections/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              title: editing.title,
              description: editing.description,
              isVisible: editing.isVisible,
              content: editing.content,
            }),
          },
        );
        setSections((prev) =>
          prev.map((s) => (s.id === editing.id ? res.data : s)),
        );
        // Use the confirmed server record as the clean baseline despite JSONB key ordering.
        setEditing(null);
      } else {
        const res = await apiFetch<{ data: SettingEntry }>(
          `/api/admin/cms/settings/${editing.sectionKey}`,
          {
            method: "PATCH",
            body: JSON.stringify({ value: editing.content }),
          },
        );
        setSettings((prev) =>
          prev.map((st) => (st.key === editing.sectionKey ? res.data : st)),
        );
        // Drop the saved settings draft too so returning never prompts after success.
        setEditing(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save section content.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Inline full-width visual editor + live Desktop/Tablet/Mobile preview!
  if (editing) {
    return (
      <form onSubmit={handleSave} style={{ display: "grid", gap: 22 }}>
        <div className="eg-heading">
          <div>
            <h1>Edit {editing.title}</h1>
            <p>
              {labelForPage(editing.pageKey, pages)} · Saving automatically
              archives the previous version.
            </p>
          </div>
          <div className="eg-actions">
            <Button type="button" disabled={saving} onClick={() => {
              if (draft && selected && (draft.title !== selected.title || draft.description !== selected.description ||
                draft.isVisible !== selected.isVisible || JSON.stringify(draft.content) !== JSON.stringify(selected.content)) &&
                !window.confirm("Discard unsaved content changes?")) return;
              setEditing(null);
              router.replace(directory);
            }}>
              Back to sections
            </Button>
            <Button type="submit" className="primary" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>

        {error && <div role="alert">{error}</div>}

        {/* Switch preview scope without resetting form fields or publishing the draft. */}
        {editorPage && <Button type="button" aria-pressed={fullPage} onClick={() => setFullPage(!fullPage)}>
          {fullPage ? "Preview section only" : "Preview full page"}
        </Button>}
        {editorPage && fullPage ? <LayoutPreview page={editorPage} sections={sections} draft={editing} />
          : <SectionPreview sectionKey={editing.sectionKey} content={editing.content} />}

        <div className="eg-panel" style={{ padding: 24 }}>
          <div className="eg-fields">
            {editing.kind === "section" && (
              <>
                <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                  <label>
                    Section title
                    <Input
                      required
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    />
                  </label>
                  <label>
                    Description
                    <Input
                      value={editing.description}
                      onChange={(e) =>
                        setEditing({ ...editing, description: e.target.value })
                      }
                    />
                  </label>
                </div>
                <label className="eg-choice">
                  <Checkbox
                    checked={editing.isVisible}
                    onCheckedChange={(checked: boolean | "indeterminate") =>
                      setEditing({ ...editing, isVisible: checked === true })
                    }
                  />
                  Visible on website
                </label>
              </>
            )}

            <SectionFormFields
              sectionKey={editing.sectionKey}
              content={editing.content}
              onChange={(content) => setEditing({ ...editing, content })}
            />
          </div>
        </div>
      </form>
    );
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* Page-wise filter pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {pageKeys.map((key) => (
            <Button
              key={key}
              type="button"
              className={activePage === key ? "primary" : undefined}
              onClick={() => router.push(key === "all" ? base : base + "?page=" + encodeURIComponent(key))}
            >
              {key === "all" ? "All pages" : labelForPage(key, pages)}
            </Button>
          ))}
        </div>

        {canManage && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <select
              data-slot="input"
              aria-label="Choose page to add FAQ section"
              value={addingFaqPage}
              onChange={(e) => setAddingFaqPage(e.target.value)}
              style={{ width: 200, height: 36 }}
            >
              <option value="">Add FAQ to page…</option>
              {eligible.filter((p) => !sections.some((s) => s.pageKey === p.slug && s.sectionKey === "faq")).map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
            <Button type="button" disabled={creating || !addingFaqPage || sections.some((s) => s.pageKey === addingFaqPage && s.sectionKey === "faq")} onClick={handleAddFaqToPage}>
              <Plus /> Add FAQ
            </Button>
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <select
          data-slot="input"
          aria-label="Filter by visibility"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | "visible" | "hidden")}
          style={{ width: 150, height: 36 }}
        >
          <option value="all">All statuses</option>
          <option value="visible">Visible only</option>
          <option value="hidden">Hidden only</option>
        </select>
        <select
          data-slot="input"
          aria-label="Sort sections"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "order" | "title")}
          style={{ width: 165, height: 36 }}
        >
          <option value="order">Sort: Display order</option>
          <option value="title">Sort: Title (A–Z)</option>
        </select>
      </div>

      {/* Use the private layout frame for published and hidden pages alike. */}
      {custom && (
        <section className="eg-panel" style={{padding: 18, display:"grid", gap:12}}>
          <h2>{custom.title} layout</h2>
          <p>Page banner → Visible sections in display order → Global footer</p>
          <div className="eg-tags">
            {canManage && <Button disabled={creating} onClick={() => addText()}><Plus />Add text</Button>}
            <Button type="button" onClick={() => setPreviewing(!previewing)}>
              {previewing ? "Close preview" : "Preview saved page"}
            </Button>
            <span>{custom.isVisible ? "Published" : "Hidden from visitors"}</span>
          </div>
          {previewing && <LayoutPreview page={custom} sections={sections} />}
        </section>
      )}
      <Directory
        title="Website Sections"
        description="Browse sections page by page. Reorder, filter, and edit visually with a live Desktop, Tablet, and Mobile preview — no JSON needed."
        query={editor.query}
        search={editor.search}
        columns={["Section", "Page", "Order", "Updated By", "Status", "Actions"]}
        count={visibleRows.length}
        loading={loading}
        error={error}
        retry={reload}
      >
        {visibleRows.map((row, idx) => (
          <tr key={row.id}
            style={targetId === row.id ? {outline:"2px solid currentColor", outlineOffset:-2} : undefined}
            onDragOver={event => {
              if (!canOrder || !dragId || saving) return;
              event.preventDefault();
              setTargetId(row.id);
            }}
            onDrop={event => {
              event.preventDefault();
              const from = visibleRows.findIndex(item => item.id === dragId);
              if (from >= 0) void moveSection(dragId, idx - from);
              setDragId("");
              setTargetId("");
            }}>
            <td>
              {/* Drag by the grip so links and buttons remain clickable. */}
              {canOrder && <span draggable={!saving} title="Drag to reorder" style={{cursor:"grab", marginRight:8}}
                onDragStart={event => {
                  event.dataTransfer.setData("text/plain", row.id);
                  event.dataTransfer.effectAllowed = "move";
                  setDragId(row.id);
                }}
                onDragEnd={() => { setDragId(""); setTargetId(""); }}>
                <GripVertical size={16} aria-hidden />
              </span>}
              <strong>{row.title}</strong>
              {row.description && <p>{row.description}</p>}
            </td>
            <td data-label="Page">
              <Badge>{labelForPage(row.pageKey, pages)}</Badge>
            </td>
            <td data-label="Order">{row.sortOrder}</td>
            <td data-label="Updated By">{row.updatedByName ?? "Seeded"}</td>
            <td data-label="Status">
              <Badge className={row.isVisible ? "active" : "inactive"}>
                {row.isVisible ? "Visible" : "Hidden"}
              </Badge>
            </td>
            <td>
              <div className="eg-actions">
                {canOrder && row.kind === "section" && (
                  <>
                    <Button
                      className="icon"
                      disabled={saving || idx === 0}
                      title="Move up"
                      aria-label={`Move ${row.title} up`}
                      onClick={() => moveSection(row.id, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      className="icon"
                      disabled={saving || idx === visibleRows.length - 1}
                      title="Move down"
                      aria-label={`Move ${row.title} down`}
                      onClick={() => moveSection(row.id, 1)}
                    >
                      <ArrowDown />
                    </Button>
                  </>
                )}
                {custom && canManage && row.sectionKey.startsWith("text-") &&
                  <Button className="icon" disabled={creating || saving} title="Duplicate as hidden text"
                    aria-label={"Duplicate " + row.title} onClick={() => addText(row)}><Copy /></Button>}
                {canManage && (
                  <Button
                    className="icon"
                    title={`Edit ${row.title}`}
                    aria-label={`Edit ${row.title}`}
                    onClick={() => {
                      setEditing(null);
                      router.push(directory + (activePage === "all" ? "?" : "&") + "edit=" + row.id);
                    }}
                  >
                    <Pencil />
                  </Button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Directory>
    </div>
  );
}
