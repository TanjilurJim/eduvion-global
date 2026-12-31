"use client";

import { Eye, EyeOff, Pencil } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  HERO_MEDIA_GUIDANCE,
  PAGE_BANNER_GUIDANCE,
} from "@/modules/cms/defaults";
import type {
  HeroSlideDTO,
  PageBannerContent,
  SiteSectionDTO,
} from "@/modules/cms/types";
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

export function HeroManager() {
  const editor = useEditor();
  const bannerEditor = useEditor();
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");

  const [slides, setSlides] = useState<HeroSlideDTO[]>([]);
  const [pageBanners, setPageBanners] = useState<SiteSectionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [routePath, setRoutePath] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  // Page banner editor state
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [editingBannerTitle, setEditingBannerTitle] = useState("");
  const [bannerLabel, setBannerLabel] = useState("");
  const [bannerTitlePrefix, setBannerTitlePrefix] = useState("");
  const [bannerTitleEmphasis, setBannerTitleEmphasis] = useState("");
  const [bannerTitleSuffix, setBannerTitleSuffix] = useState("");
  const [bannerDescription, setBannerDescription] = useState("");
  const [bannerImageUrl, setBannerImageUrl] = useState("");
  const [bannerHref, setBannerHref] = useState("");
  const [bannerLinkLabel, setBannerLinkLabel] = useState("");

  const load = useCallback(async () => {
    const [heroRes, secRes] = await Promise.all([
      apiFetch<{ data: HeroSlideDTO[] }>("/api/admin/cms/hero"),
      apiFetch<{ data: SiteSectionDTO[] }>("/api/admin/cms/sections"),
    ]);
    return {
      slides: heroRes.data,
      banners: secRes.data.filter((s) => s.pageKey === "banner"),
    };
  }, [apiFetch]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await load();
      setSlides(data.slides);
      setPageBanners(data.banners);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load banners.",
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
          setSlides(data.slides);
          setPageBanners(data.banners);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load banners.",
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

  const filtered = useMemo(() => {
    if (!editor.filter) return slides;
    return slides.filter((s) =>
      `${s.country} ${s.city} ${s.altText}`
        .toLowerCase()
        .includes(editor.filter),
    );
  }, [slides, editor.filter]);

  const filteredBanners = useMemo(() => {
    if (!bannerEditor.filter) return pageBanners;
    return pageBanners.filter((b) =>
      `${b.title} ${b.sectionKey} ${b.description}`
        .toLowerCase()
        .includes(bannerEditor.filter),
    );
  }, [pageBanners, bannerEditor.filter]);

  function resetForm() {
    editor.setOpen(false);
    setError(null);
    setEditingId(null);
    setCountry("");
    setCity("");
    setImageUrl("");
    setAltText("");
    setRoutePath("");
    setSortOrder(slides.length);
    setIsVisible(true);
  }

  function startEdit(slide: HeroSlideDTO) {
    setEditingId(slide.id);
    setCountry(slide.country);
    setCity(slide.city);
    setImageUrl(slide.imageUrl);
    setAltText(slide.altText);
    setRoutePath(slide.routePath);
    setSortOrder(slide.sortOrder);
    setIsVisible(slide.isVisible);
    setError(null);
    editor.show();
  }

  function resetBannerForm() {
    bannerEditor.setOpen(false);
    setBannerError(null);
    setEditingBannerId(null);
    setEditingBannerTitle("");
  }

  function startEditBanner(section: SiteSectionDTO) {
    const content = section.content as unknown as Partial<PageBannerContent>;
    setEditingBannerId(section.id);
    setEditingBannerTitle(section.title);
    setBannerLabel(content.label ?? "");
    setBannerTitlePrefix(content.titlePrefix ?? "");
    setBannerTitleEmphasis(content.titleEmphasis ?? "");
    setBannerTitleSuffix(content.titleSuffix ?? "");
    setBannerDescription(content.description ?? "");
    setBannerImageUrl(content.imageUrl ?? "");
    setBannerHref(content.href ?? "#contact");
    setBannerLinkLabel(content.linkLabel ?? "Learn more");
    setBannerError(null);
    bannerEditor.show();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      country,
      city,
      imageUrl,
      altText,
      routePath,
      sortOrder: Number(sortOrder) || 0,
      isVisible,
    };
    try {
      if (editingId) {
        await apiFetch(`/api/admin/cms/hero/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/admin/cms/hero", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      await reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save hero banner.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleBannerSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!editingBannerId) return;
    setSavingBanner(true);
    setBannerError(null);
    try {
      await apiFetch(`/api/admin/cms/sections/${editingBannerId}`, {
        method: "PATCH",
        body: JSON.stringify({
          content: {
            label: bannerLabel,
            titlePrefix: bannerTitlePrefix,
            titleEmphasis: bannerTitleEmphasis,
            titleSuffix: bannerTitleSuffix,
            description: bannerDescription,
            imageUrl: bannerImageUrl,
            href: bannerHref,
            linkLabel: bannerLinkLabel,
          },
        }),
      });
      resetBannerForm();
      await reload();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Failed to save page banner.",
      );
    } finally {
      setSavingBanner(false);
    }
  }

  async function toggleVisibility(slide: HeroSlideDTO) {
    await apiFetch(`/api/admin/cms/hero/${slide.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isVisible: !slide.isVisible }),
    });
    await reload();
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/admin/cms/hero/${id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <div style={{ display: "grid", gap: 36 }}>
      <div>
        <div
          role="status"
          style={{
            marginBottom: 20,
            padding: "14px 18px",
            borderRadius: 10,
            border: "1px solid var(--line)",
            background: "var(--surface)",
            color: "var(--ink)",
          }}
        >
          <strong>Responsive Hero Image Dimensions:</strong> {HERO_MEDIA_GUIDANCE}
        </div>

        <Directory
          title="Hero Banners"
          description="Manage country-linked hero skyline slides shown on the home page."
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
          columns={["Country & City", "Preview", "Order", "Status", "Actions"]}
          count={filtered.length}
          loading={loading}
          error={editor.open ? null : error}
          retry={reload}
        >
          {filtered.map((slide) => (
            <tr key={slide.id}>
              <td>
                <strong>{slide.country}</strong>
                <p>{slide.city}</p>
              </td>
              <td data-label="Preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.imageUrl}
                  alt={slide.altText || `${slide.city}, ${slide.country}`}
                  style={{
                    width: 96,
                    height: 54,
                    objectFit: "cover",
                    borderRadius: 6,
                    border: "1px solid var(--line)",
                  }}
                />
              </td>
              <td data-label="Order">{slide.sortOrder}</td>
              <td data-label="Status">
                <Badge className={slide.isVisible ? "active" : "inactive"}>
                  {slide.isVisible ? "Visible" : "Hidden"}
                </Badge>
              </td>
              <td>
                <div className="eg-actions">
                  {canManage && (
                    <>
                      <Button
                        className="icon"
                        title={slide.isVisible ? "Hide slide" : "Show slide"}
                        aria-label={`${slide.isVisible ? "Hide" : "Show"} ${slide.country}`}
                        onClick={() => toggleVisibility(slide)}
                      >
                        {slide.isVisible ? <Eye /> : <EyeOff />}
                      </Button>
                      <Button
                        className="icon"
                        title="Edit slide"
                        aria-label={`Edit ${slide.country}`}
                        onClick={() => startEdit(slide)}
                      >
                        <Pencil />
                      </Button>
                      <Confirm
                        name={`${slide.country} (${slide.city})`}
                        onConfirm={() => handleDelete(slide.id)}
                      />
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Directory>
      </div>

      <div>
        <div
          role="status"
          style={{
            marginBottom: 20,
            padding: "14px 18px",
            borderRadius: 10,
            border: "1px solid var(--line)",
            background: "var(--surface)",
            color: "var(--ink)",
          }}
        >
          <strong>Inner Page Banner Dimensions:</strong> {PAGE_BANNER_GUIDANCE}
        </div>

        <Directory
          title="Page Banners"
          description="Edit banners for About, Services, Destinations, and individual country pages."
          query={bannerEditor.query}
          search={bannerEditor.search}
          columns={["Page", "Preview", "Headline", "Actions"]}
          count={filteredBanners.length}
          loading={loading}
          error={bannerEditor.open ? null : bannerError}
          retry={reload}
        >
          {filteredBanners.map((banner) => {
            const content = banner.content as unknown as Partial<PageBannerContent>;
            return (
              <tr key={banner.id}>
                <td>
                  <strong>{banner.title}</strong>
                  <p>{banner.description}</p>
                </td>
                <td data-label="Preview">
                  {content.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={content.imageUrl}
                      alt={banner.title}
                      style={{
                        width: 112,
                        height: 44,
                        objectFit: "cover",
                        borderRadius: 6,
                        border: "1px solid var(--line)",
                      }}
                    />
                  ) : (
                    <Badge>Solid navy</Badge>
                  )}
                </td>
                <td data-label="Headline">
                  {content.titlePrefix} <em>{content.titleEmphasis}</em>{" "}
                  {content.titleSuffix}
                </td>
                <td>
                  <div className="eg-actions">
                    {canManage && (
                      <Button
                        className="icon"
                        title={`Edit ${banner.title}`}
                        aria-label={`Edit ${banner.title}`}
                        onClick={() => startEditBanner(banner)}
                      >
                        <Pencil />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </Directory>
      </div>

      <Editor
        editor={editor}
        title={editingId ? "Edit hero banner" : "Add hero banner"}
        description={HERO_MEDIA_GUIDANCE}
        close={resetForm}
        submit={handleSubmit}
        saving={saving}
        error={error}
      >
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Country
            <Input
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Malaysia"
            />
          </label>
          <label>
            City
            <Input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Kuala Lumpur"
            />
          </label>
        </div>

        <MediaUploadField
          label="Hero Banner Image"
          value={imageUrl}
          onChange={setImageUrl}
          category="hero"
          guidance={HERO_MEDIA_GUIDANCE}
          accept="image/webp,image/jpeg,image/png"
        />

        <label>
          Alt text
          <Input
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Kuala Lumpur skyline in Malaysia"
          />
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
        </div>

        <label>
          Flight route SVG path (optional)
          <Input
            value={routePath}
            onChange={(e) => setRoutePath(e.target.value)}
            placeholder="Leave blank to use default curved path"
          />
        </label>

        <label className="eg-choice">
          <Checkbox
            checked={isVisible}
            onCheckedChange={(checked: boolean | "indeterminate") =>
              setIsVisible(checked === true)
            }
          />
          Visible in hero destination switcher
        </label>
      </Editor>

      <Editor
        editor={bannerEditor}
        title={`Edit ${editingBannerTitle}`}
        description={PAGE_BANNER_GUIDANCE}
        close={resetBannerForm}
        submit={handleBannerSubmit}
        saving={savingBanner}
        error={bannerError}
      >
        <label>
          Eyebrow label
          <Input
            required
            value={bannerLabel}
            onChange={(e) => setBannerLabel(e.target.value)}
          />
        </label>

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Headline prefix
            <Input
              value={bannerTitlePrefix}
              onChange={(e) => setBannerTitlePrefix(e.target.value)}
              placeholder="Study in"
            />
          </label>
          <label>
            Italic emphasis
            <Input
              required
              value={bannerTitleEmphasis}
              onChange={(e) => setBannerTitleEmphasis(e.target.value)}
              placeholder="Malaysia."
            />
          </label>
        </div>

        <label>
          Headline suffix (optional)
          <Input
            value={bannerTitleSuffix}
            onChange={(e) => setBannerTitleSuffix(e.target.value)}
            placeholder="begin."
          />
        </label>

        <label>
          Banner description
          <Input
            required
            value={bannerDescription}
            onChange={(e) => setBannerDescription(e.target.value)}
          />
        </label>

        <MediaUploadField
          label="Banner background image (optional)"
          value={bannerImageUrl}
          onChange={setBannerImageUrl}
          category="banner"
          guidance={PAGE_BANNER_GUIDANCE}
          accept="image/webp,image/jpeg,image/png"
        />

        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Secondary button label
            <Input
              required
              value={bannerLinkLabel}
              onChange={(e) => setBannerLinkLabel(e.target.value)}
            />
          </label>
          <label>
            Secondary button URL
            <Input
              required
              value={bannerHref}
              onChange={(e) => setBannerHref(e.target.value)}
            />
          </label>
        </div>
      </Editor>
    </div>
  );
}
