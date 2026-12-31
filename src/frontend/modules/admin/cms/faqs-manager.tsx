"use client";

import { Plus } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { DEFAULT_FAQ } from "@/modules/cms/defaults";
import type { CmsPageDTO, SiteSectionDTO } from "@/modules/cms/types";
import { Button, Checkbox } from "../admin-ui";
import { useAdminAuth } from "../auth-context";
import { SectionFormFields } from "./section-form-fields";
import { SectionPreview } from "./section-preview";

export function FaqsManager() {
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");

  const [faqSections, setFaqSections] = useState<SiteSectionDTO[]>([]);
  const [pages, setPages] = useState<CmsPageDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  // Track visibility alongside unsaved FAQ edits so sample copy stays private.
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState<Record<string, unknown>>(DEFAULT_FAQ as unknown as Record<string, unknown>);
  const [newPageKey, setNewPageKey] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [secRes, pagesRes] = await Promise.all([
      apiFetch<{ data: SiteSectionDTO[] }>("/api/admin/cms/sections"),
      apiFetch<{ data: CmsPageDTO[] }>("/api/admin/cms/pages"),
    ]);
    return {
      faqs: secRes.data.filter(
        (s) => s.sectionKey === "faq" && s.pageKey !== "banner",
      ),
      pages: pagesRes.data,
    };
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (!active) return;
        setFaqSections(data.faqs);
        setPages(data.pages);
        if (data.faqs[0]) {
          setSelectedId(data.faqs[0].id);
          setVisible(data.faqs[0].isVisible);
          setDraft(structuredClone(data.faqs[0].content));
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load FAQs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  function selectSection(section: SiteSectionDTO) {
    setSelectedId(section.id);
    setVisible(section.isVisible);
    setDraft(structuredClone(section.content));
    setError(null);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: SiteSectionDTO }>(
        `/api/admin/cms/sections/${selectedId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ content: draft, isVisible: visible }),
        },
      );
      setFaqSections((prev) =>
        prev.map((s) => (s.id === selectedId ? res.data : s)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save FAQs.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateForPage() {
    if (!newPageKey) return;
    setError(null);
    try {
      const page = pages.find((p) => p.slug === newPageKey);
      const res = await apiFetch<{ data: SiteSectionDTO }>(
        "/api/admin/cms/sections",
        {
          method: "POST",
          body: JSON.stringify({
            pageKey: newPageKey,
            sectionKey: "faq",
            title: `${page?.title ?? newPageKey} FAQ`,
            description: `Questions & answers for ${page?.title ?? newPageKey}.`,
            content: DEFAULT_FAQ,
            isVisible: false,
            sortOrder: 99,
          }),
        },
      );
      setFaqSections((prev) => [...prev, res.data]);
      selectSection(res.data);
      setNewPageKey("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create FAQ list.");
    }
  }

  const availablePages = pages.filter(
    (p) => /^\/(?!\/)[^?#]*$/.test(p.url) && !faqSections.some((s) => s.pageKey === p.slug),
  );

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className="eg-heading">
        <div>
          <h1>FAQs</h1>
          <p>
            Manage questions and answers for the dedicated <code>/faq</code> page,
            Home page, or any other page on the site.
          </p>
        </div>
        {canManage && availablePages.length > 0 && (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <select
              data-slot="input"
              aria-label="Create FAQ list for page"
              value={newPageKey}
              onChange={(e) => setNewPageKey(e.target.value)}
              style={{ width: 200, height: 36 }}
            >
              <option value="">Create FAQ for page…</option>
              {availablePages.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
            <Button type="button" disabled={!newPageKey} onClick={handleCreateForPage}>
              <Plus /> Add
            </Button>
          </div>
        )}
      </div>

      {error && <div role="alert">{error}</div>}
      {loading && <p>Loading FAQs…</p>}

      {!loading && faqSections.length > 0 && (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {faqSections.map((section) => (
              <Button
                key={section.id}
                type="button"
                className={selectedId === section.id ? "primary" : undefined}
                onClick={() => selectSection(section)}
              >
                {section.title}
              </Button>
            ))}
          </div>

          <SectionPreview sectionKey="faq" content={draft} />

          <form onSubmit={handleSave} className="eg-panel" style={{ padding: 24 }}>
            <div className="eg-fields">
              {/* Publishing stays explicit in both FAQ editing entry points. */}
              {canManage && <label className="eg-tags">
                <Checkbox checked={visible} onCheckedChange={checked => setVisible(checked === true)} />
                Show on the website when this page is published
              </label>}
              <SectionFormFields
                sectionKey="faq"
                content={draft}
                onChange={setDraft}
              />
              {canManage && (
                <div className="eg-actions" style={{ justifyContent: "flex-start" }}>
                  <Button type="submit" className="primary" disabled={saving}>
                    {saving ? "Saving…" : "Save FAQs"}
                  </Button>
                </div>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
}
