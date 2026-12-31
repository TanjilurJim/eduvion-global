"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { CmsPageDTO } from "@/modules/cms/types";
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

export function PagesManager() {
  const editor = useEditor();
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");

  const [pages, setPages] = useState<CmsPageDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [url, setUrl] = useState("/");
  const [description, setDescription] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [hasBanner, setHasBanner] = useState(true);

  const load = useCallback(async () => {
    const res = await apiFetch<{ data: CmsPageDTO[] }>("/api/admin/cms/pages");
    return res.data;
  }, [apiFetch]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPages(await load());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pages.");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) setPages(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load pages.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  const filtered = useMemo(() => {
    if (!editor.filter) return pages;
    return pages.filter((p) =>
      `${p.title} ${p.slug} ${p.url} ${p.description}`
        .toLowerCase()
        .includes(editor.filter),
    );
  }, [pages, editor.filter]);

  function resetForm() {
    editor.setOpen(false);
    setError(null);
    setEditingId(null);
    setTitle("");
    setSlug("");
    setUrl("/");
    setDescription("");
    setIsVisible(true);
    setHasBanner(true);
  }

  function startEdit(page: CmsPageDTO) {
    setEditingId(page.id);
    setTitle(page.title);
    setSlug(page.slug);
    setUrl(page.url);
    setDescription(page.description);
    setIsVisible(page.isVisible);
    setError(null);
    editor.show();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await apiFetch(`/api/admin/cms/pages/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ title, slug, url, description, isVisible }),
        });
      } else {
        await apiFetch("/api/admin/cms/pages", {
          method: "POST",
          body: JSON.stringify({
            title,
            slug,
            url,
            description,
            isVisible,
            hasBanner,
          }),
        });
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save page.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/admin/cms/pages/${id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <>
      <Directory
        title="Pages"
        description="Manage website pages, their sections and navigation links."
        create={
          canManage
            ? () => {
                resetForm();
                editor.show();
              }
            : undefined
        }
        query={editor.query}
        search={editor.search}
        columns={["Page", "URL", "Type", "Status", "Actions"]}
        count={filtered.length}
        loading={loading}
        error={editor.open ? null : error}
        retry={reload}
      >
        {filtered.map((page) => (
          <tr key={page.id}>
            <td>
              <strong>{page.title}</strong>
              {page.description && <p>{page.description}</p>}
            </td>
            <td data-label="URL">
              {/* Open a page with its own layout selected, including pages with no sections yet. */}
              {page.isVisible && /^\/[a-z0-9-]*$/.test(page.url)
                ? <Link href={page.url} target="_blank" rel="noopener noreferrer"><u>{page.url}</u> ↗</Link>
                : <code>{page.url}</code>}
              {/^\/(?!\/)[^?#]*$/.test(page.url) && (
                <p><Link href={"/admin/site-settings/sections?page=" + encodeURIComponent(page.slug)}>
                  <u>Manage layout</u>
                </Link></p>
              )}
            </td>
            <td data-label="Type">
              <Badge>{page.isSystem ? "System" : "Custom"}</Badge>
            </td>
            <td data-label="Status">
              <Badge className={page.isVisible ? "active" : "inactive"}>
                {page.isVisible ? "Active" : "Hidden"}
              </Badge>
            </td>
            <td>
              <div className="eg-actions">
                {canManage && (
                  <>
                    <Button
                      className="icon"
                      title="Edit page"
                      aria-label={`Edit ${page.title}`}
                      onClick={() => startEdit(page)}
                    >
                      <Pencil />
                    </Button>
                    {!page.isSystem && (
                      <Confirm
                        name={page.title}
                        onConfirm={() => handleDelete(page.id)}
                      />
                    )}
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Directory>

      <Editor
        editor={editor}
        title={editingId ? "Edit page" : "Add page"}
        description="Use a unique path such as /ahmed for a custom page. Manage its layout after saving."
        close={resetForm}
        submit={handleSubmit}
        saving={saving}
        error={error}
      >
        <label>
          Title
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Events"
          />
        </label>
        <label>
          Slug
          <Input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="events"
          />
        </label>
        <label>
          URL
          <Input
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/events"
          />
        </label>
        <label>
          Description
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short note for editors"
          />
        </label>
        <label className="eg-choice">
          <Checkbox
            checked={isVisible}
            onCheckedChange={(checked: boolean | "indeterminate") => setIsVisible(checked === true)}
          />
          Marked active (available publicly)
        </label>
        {!editingId && (
          <label className="eg-choice">
            <Checkbox
              checked={hasBanner}
              onCheckedChange={(checked: boolean | "indeterminate") =>
                setHasBanner(checked === true)
              }
            />
            Enable hero banner (auto-adds this page to Hero &amp; Page Banners)
          </label>
        )}
      </Editor>
    </>
  );
}
