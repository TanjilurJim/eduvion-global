"use client";

import { Upload } from "lucide-react";
import React, { useRef, useState } from "react";
import { Button, Input } from "../admin-ui";
import { useAdminAuth } from "../auth-context";

export function MediaUploadField({
  label,
  value,
  onChange,
  category,
  guidance,
  accept = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/x-icon",
  disabled = false,
  previewDark = false,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category: string;
  guidance?: string;
  accept?: string;
  disabled?: boolean;
  previewDark?: boolean;
}) {
  const { apiFetch } = useAdminAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);
      formData.append("altText", label);
      const res = await apiFetch<{ data: { url: string } }>(
        "/api/admin/cms/media",
        {
          method: "POST",
          body: formData,
        },
      );
      onChange(res.data.url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Unable to upload image.",
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <label style={{ fontWeight: 660 }}>
        {label}
        {guidance && (
          <span
            style={{
              display: "block",
              fontSize: 13,
              fontWeight: 500,
              color: "var(--sub)",
              marginTop: 2,
            }}
          >
            {guidance}
          </span>
        )}
      </label>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "center",
        }}
      >
        <div style={{ flex: "1 1 220px" }}>
          <Input
            type="text"
            value={value}
            disabled={disabled}
            placeholder="/landing/... or uploaded /api/media/..."
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        {!disabled && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <Button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={15} />
              {uploading ? "Uploading…" : "Upload"}
            </Button>
          </>
        )}
      </div>

      {uploadError && <div role="alert">{uploadError}</div>}

      {value && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 12,
            borderRadius: 8,
            border: "1px solid var(--line)",
            background: previewDark ? "#102a58" : "#f6f8fb",
            maxWidth: 280,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label + " preview"}
            style={{ maxHeight: 72, maxWidth: "100%", objectFit: "contain" }}
          />
        </div>
      )}
    </div>
  );
}
