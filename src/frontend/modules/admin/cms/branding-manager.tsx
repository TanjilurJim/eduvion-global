"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BRANDING_MEDIA_GUIDANCE,
  DEFAULT_BRANDING,
  DEFAULT_HEADER_CTA,
} from "@/modules/cms/defaults";
import type { BrandingSettings, HeaderCtaSettings } from "@/modules/cms/types";
import { Button, Checkbox, Input } from "../admin-ui";
import { useAdminAuth } from "../auth-context";
import { MediaUploadField } from "./media-upload-field";

export function BrandingManager() {
  const { can, apiFetch } = useAdminAuth();
  const canManage = can("cms.manage");
  const [branding, setBranding] = useState<BrandingSettings>(DEFAULT_BRANDING);
  const [cta, setCta] = useState<HeaderCtaSettings>(DEFAULT_HEADER_CTA);
  const [loading, setLoading] = useState(true);
  const [savingBranding, setSavingBranding] = useState(false);
  const [savingCta, setSavingCta] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await apiFetch<{
      data: Array<{ key: string; value: Record<string, unknown> }>;
    }>("/api/admin/cms/settings");
    const byKey = new Map(res.data.map((r) => [r.key, r.value]));
    return {
      branding: {
        ...DEFAULT_BRANDING,
        ...(byKey.get("branding") as Partial<BrandingSettings> | undefined),
      },
      cta: {
        ...DEFAULT_HEADER_CTA,
        ...(byKey.get("header_cta") as Partial<HeaderCtaSettings> | undefined),
      },
    };
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) {
          setBranding(data.branding);
          setCta(data.cta);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load settings.",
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

  async function saveBranding(event: React.FormEvent) {
    event.preventDefault();
    setSavingBranding(true);
    setError(null);
    try {
      await apiFetch("/api/admin/cms/settings/branding", {
        method: "PATCH",
        body: JSON.stringify({ value: branding }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save branding.");
    } finally {
      setSavingBranding(false);
    }
  }

  async function saveHeaderCta(event: React.FormEvent) {
    event.preventDefault();
    setSavingCta(true);
    setError(null);
    try {
      await apiFetch("/api/admin/cms/settings/header_cta", {
        method: "PATCH",
        body: JSON.stringify({ value: cta }),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save header button.",
      );
    } finally {
      setSavingCta(false);
    }
  }

  return (
    <>
      <div className="eg-heading">
        <div>
          <h1>Branding &amp; Loader</h1>
          <p>
            Update the website logo, favicon, optional loading GIF, and header
            call-to-action. Previous settings are archived on every save.
          </p>
        </div>
      </div>

      {error && <div role="alert">{error}</div>}
      {loading && <p>Loading branding settings…</p>}

      {!loading && (
        <div style={{ display: "grid", gap: 22 }}>
          <form onSubmit={saveBranding} className="eg-panel" style={{ padding: 24 }}>
            <h2>Identity &amp; Brand Assets</h2>
            <p style={{ marginTop: 4, marginBottom: 20 }}>
              Upload images directly (stored securely in PostgreSQL) or enter a
              local path.
            </p>

            <div className="eg-fields">
              <div
                style={{
                  display: "grid",
                  gap: 16,
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                }}
              >
                <label>
                  Site name
                  <Input
                    required
                    disabled={!canManage}
                    value={branding.siteName}
                    onChange={(e) =>
                      setBranding({ ...branding, siteName: e.target.value })
                    }
                  />
                </label>
                <label>
                  Tagline
                  <Input
                    disabled={!canManage}
                    value={branding.tagline}
                    onChange={(e) =>
                      setBranding({ ...branding, tagline: e.target.value })
                    }
                  />
                </label>
              </div>

              <MediaUploadField
                label="Logo (Light — for dark hero/footer header)"
                value={branding.logoLightUrl}
                onChange={(url) => setBranding({ ...branding, logoLightUrl: url })}
                category="logo"
                guidance={BRANDING_MEDIA_GUIDANCE.logoLight}
                disabled={!canManage}
                previewDark
              />

              <MediaUploadField
                label="Logo (Dark — for light backgrounds)"
                value={branding.logoDarkUrl}
                onChange={(url) => setBranding({ ...branding, logoDarkUrl: url })}
                category="logo"
                guidance={BRANDING_MEDIA_GUIDANCE.logoDark}
                disabled={!canManage}
              />

              <MediaUploadField
                label="Favicon"
                value={branding.faviconUrl}
                onChange={(url) => setBranding({ ...branding, faviconUrl: url })}
                category="favicon"
                guidance={BRANDING_MEDIA_GUIDANCE.favicon}
                accept="image/x-icon,image/vnd.microsoft.icon,image/png,image/svg+xml"
                disabled={!canManage}
              />

              <MediaUploadField
                label="Loader GIF / Animation (Optional)"
                value={branding.loaderUrl}
                onChange={(url) => setBranding({ ...branding, loaderUrl: url })}
                category="loader"
                guidance={BRANDING_MEDIA_GUIDANCE.loader}
                accept="image/gif,image/webp,image/png,image/svg+xml"
                disabled={!canManage}
              />

              <label className="eg-choice">
                <Checkbox
                  disabled={!canManage}
                  checked={branding.loaderEnabled}
                  onCheckedChange={(checked: boolean | "indeterminate") =>
                    setBranding({
                      ...branding,
                      loaderEnabled: checked === true,
                    })
                  }
                />
                Enable loader overlay on website load
              </label>

              {canManage && (
                <div className="eg-actions" style={{ justifyContent: "flex-start" }}>
                  <Button type="submit" className="primary" disabled={savingBranding}>
                    {savingBranding ? "Saving…" : "Save branding"}
                  </Button>
                </div>
              )}
            </div>
          </form>

          <form onSubmit={saveHeaderCta} className="eg-panel" style={{ padding: 24 }}>
            <h2>Header CTA Button</h2>
            <p style={{ marginTop: 4, marginBottom: 20 }}>
              Control the action button shown on the right side of the navbar.
            </p>
            <div className="eg-fields">
              <div
                style={{
                  display: "grid",
                  gap: 16,
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                }}
              >
                <label>
                  Button label
                  <Input
                    required
                    disabled={!canManage}
                    value={cta.label}
                    onChange={(e) => setCta({ ...cta, label: e.target.value })}
                  />
                </label>
                <label>
                  Destination URL
                  <Input
                    required
                    disabled={!canManage}
                    value={cta.url}
                    onChange={(e) => setCta({ ...cta, url: e.target.value })}
                  />
                </label>
              </div>
              <label className="eg-choice">
                <Checkbox
                  disabled={!canManage}
                  checked={cta.isVisible}
                  onCheckedChange={(checked: boolean | "indeterminate") =>
                    setCta({ ...cta, isVisible: checked === true })
                  }
                />
                Show header button on website
              </label>
              {canManage && (
                <div className="eg-actions" style={{ justifyContent: "flex-start" }}>
                  <Button type="submit" className="primary" disabled={savingCta}>
                    {savingCta ? "Saving…" : "Save header button"}
                  </Button>
                </div>
              )}
            </div>
          </form>
        </div>
      )}
    </>
  );
}
