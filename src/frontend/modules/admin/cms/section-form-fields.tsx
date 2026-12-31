"use client";

import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import React, { useState } from "react";
import { Button, Confirm, Input } from "../admin-ui";
import { MediaUploadField } from "./media-upload-field";

function TextArea({
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <textarea
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      style={{
        display: "block",
        width: "100%",
        marginTop: 6,
        padding: "10px 12px",
        borderRadius: 7,
        border: "1px solid light-dark(#bac6d5, #61718a)",
        background: "var(--surface)",
        color: "var(--ink)",
        font: "inherit",
        fontWeight: 500,
        resize: "vertical",
      }}
    />
  );
}

function CollapsibleList<T>({
  legend,
  items,
  getTitle,
  getConfirmName,
  onRemove,
  onAdd,
  addLabel,
  renderItem,
}: {
  legend: string;
  items: T[];
  getTitle: (item: T, index: number) => string;
  getConfirmName: (item: T, index: number) => string;
  onRemove: (index: number) => void;
  onAdd: () => void;
  addLabel: string;
  renderItem: (item: T, index: number) => React.ReactNode;
}) {
  const [openSet, setOpenSet] = useState<Set<number>>(() => new Set([0]));

  function toggle(idx: number) {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  function expandAll() {
    setOpenSet(new Set(items.map((_, i) => i)));
  }

  function collapseAll() {
    setOpenSet(new Set());
  }

  function handleAdd() {
    const newIndex = items.length;
    onAdd();
    setOpenSet((prev) => new Set(prev).add(newIndex));
  }

  return (
    <fieldset>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          marginBottom: 10,
          flexWrap: "wrap",
        }}
      >
        <legend style={{ margin: 0 }}>
          {legend} ({items.length})
        </legend>
        {items.length > 0 && (
          <div style={{ display: "flex", gap: 6 }}>
            <Button
              type="button"
              onClick={expandAll}
              style={{ minHeight: 30, padding: "0 10px", fontSize: 12 }}
            >
              Expand all
            </Button>
            <Button
              type="button"
              onClick={collapseAll}
              style={{ minHeight: 30, padding: "0 10px", fontSize: 12 }}
            >
              Collapse all
            </Button>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {items.map((item, idx) => {
          const isOpen = openSet.has(idx);
          return (
            <div
              key={idx}
              style={{
                border: "1px solid var(--line)",
                borderRadius: 10,
                background: "var(--surface)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "10px 14px",
                  background: isOpen
                    ? "light-dark(#f8f9fc, #1b283c)"
                    : "transparent",
                }}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    textAlign: "left",
                    background: "none",
                    border: 0,
                    padding: 0,
                    color: "var(--ink)",
                    fontWeight: 660,
                    fontSize: 14,
                    cursor: "pointer",
                    minWidth: 0,
                  }}
                >
                  {isOpen ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {getTitle(item, idx)}
                  </span>
                </button>
                <Confirm
                  name={getConfirmName(item, idx)}
                  onConfirm={async () => {
                    onRemove(idx);
                    setOpenSet((prev) => {
                      const next = new Set<number>();
                      prev.forEach((openIdx) => {
                        if (openIdx < idx) next.add(openIdx);
                        else if (openIdx > idx) next.add(openIdx - 1);
                      });
                      return next;
                    });
                  }}
                />
              </div>

              {isOpen && (
                <div
                  style={{
                    padding: 14,
                    borderTop: "1px solid var(--line)",
                    display: "grid",
                    gap: 10,
                  }}
                >
                  {renderItem(item, idx)}
                </div>
              )}
            </div>
          );
        })}

        <Button type="button" onClick={handleAdd}>
          <Plus /> {addLabel}
        </Button>
      </div>
    </fieldset>
  );
}

function asStr(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function asArr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

export function SectionFormFields({
  sectionKey,
  content,
  onChange,
}: {
  sectionKey: string;
  content: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const set = (key: string, value: unknown) =>
    onChange({ ...content, [key]: value });

  // Keep repeated text instances independent while sharing the same form.
  if (sectionKey.startsWith("text-")) {
    return <>
      <label>Heading<Input required value={asStr(content.heading)} onChange={(e) => set("heading", e.target.value)} /></label>
      <label>Body<TextArea rows={7} value={asStr(content.body)} onChange={(value) => set("body", value)} /></label>
    </>;
  }

  if (sectionKey === "hero_copy") {
    return (
      <>
        <label>
          Eyebrow label
          <Input
            value={asStr(content.eyebrow)}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Headline line 1
            <Input
              value={asStr(content.headlineTop)}
              onChange={(e) => set("headlineTop", e.target.value)}
            />
          </label>
          <label>
            Headline emphasis (orange italic)
            <Input
              value={asStr(content.headlineEmphasis)}
              onChange={(e) => set("headlineEmphasis", e.target.value)}
            />
          </label>
        </div>
        <label>
          Summary paragraph
          <TextArea
            value={asStr(content.summary)}
            onChange={(v) => set("summary", v)}
          />
        </label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Primary button label
            <Input
              value={asStr(content.primaryCtaLabel)}
              onChange={(e) => set("primaryCtaLabel", e.target.value)}
            />
          </label>
          <label>
            Secondary button label
            <Input
              value={asStr(content.secondaryCtaLabel)}
              onChange={(e) => set("secondaryCtaLabel", e.target.value)}
            />
          </label>
        </div>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Secondary button URL
            <Input
              value={asStr(content.secondaryCtaUrl)}
              onChange={(e) => set("secondaryCtaUrl", e.target.value)}
            />
          </label>
          <label>
            Destination picker heading
            <Input
              value={asStr(content.pickerHeading)}
              onChange={(e) => set("pickerHeading", e.target.value)}
            />
          </label>
        </div>
      </>
    );
  }

  if (sectionKey === "featured_universities") {
    const items = asArr<{
      name: string;
      logoUrl: string;
      url?: string;
      country?: string;
    }>(content.items);
    return (
      <>
        <label>
          Section heading
          <Input
            value={asStr(content.heading)}
            onChange={(e) => set("heading", e.target.value)}
            placeholder="Featured universities"
          />
        </label>

        <CollapsibleList
          legend="Carousel Universities"
          items={items}
          getTitle={(u, idx) =>
            `#${idx + 1}${u.name ? ` — ${u.name}` : ""}${u.country ? ` (${u.country})` : ""}`
          }
          getConfirmName={(u, idx) =>
            u.name ? `"${u.name}"` : `University #${idx + 1}`
          }
          onRemove={(idx) =>
            set(
              "items",
              items.filter((_, i) => i !== idx),
            )
          }
          onAdd={() =>
            set("items", [
              ...items,
              { name: "", logoUrl: "", url: "", country: "" },
            ])
          }
          addLabel="Add university"
          renderItem={(school, idx) => (
            <>
              <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
                <label>
                  University name
                  <Input
                    value={school.name}
                    placeholder="University of Sydney"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...school, name: e.target.value };
                      set("items", next);
                    }}
                  />
                </label>
                <label>
                  Country (optional)
                  <Input
                    value={school.country ?? ""}
                    placeholder="Australia"
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...school, country: e.target.value };
                      set("items", next);
                    }}
                  />
                </label>
              </div>
              <MediaUploadField
                label="University logo"
                value={school.logoUrl}
                onChange={(logoUrl) => {
                  const next = [...items];
                  next[idx] = { ...school, logoUrl };
                  set("items", next);
                }}
                category="universities"
                guidance="Transparent PNG, SVG, or WebP, ~370 × 140 px (landscape logo)."
              />
              <label>
                Website URL (optional)
                <Input
                  value={school.url ?? ""}
                  placeholder="https://www.sydney.edu.au/"
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...school, url: e.target.value };
                    set("items", next);
                  }}
                />
              </label>
            </>
          )}
        />
      </>
    );
  }

  if (sectionKey === "faq") {
    const items = asArr<{ question: string; answer: string }>(content.items);
    return (
      <>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Eyebrow label
            <Input
              value={asStr(content.eyebrow)}
              onChange={(e) => set("eyebrow", e.target.value)}
            />
          </label>
          <label>
            Section heading
            <Input
              value={asStr(content.heading)}
              onChange={(e) => set("heading", e.target.value)}
            />
          </label>
        </div>

        <CollapsibleList
          legend="Questions & Answers"
          items={items}
          getTitle={(item, idx) =>
            `Question #${idx + 1}${item.question ? ` — ${item.question}` : ""}`
          }
          getConfirmName={(item, idx) =>
            item.question ? `"${item.question}"` : `Question #${idx + 1}`
          }
          onRemove={(idx) =>
            set(
              "items",
              items.filter((_, i) => i !== idx),
            )
          }
          onAdd={() => set("items", [...items, { question: "", answer: "" }])}
          addLabel="Add question"
          renderItem={(item, idx) => (
            <>
              <label>
                Question
                <Input
                  value={item.question}
                  placeholder="Type the student question..."
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, question: e.target.value };
                    set("items", next);
                  }}
                />
              </label>
              <label>
                Answer
                <TextArea
                  rows={3}
                  value={item.answer}
                  placeholder="Write a clear, helpful answer..."
                  onChange={(v) => {
                    const next = [...items];
                    next[idx] = { ...item, answer: v };
                    set("items", next);
                  }}
                />
              </label>
            </>
          )}
        />
      </>
    );
  }

  if (sectionKey === "why_eduvion") {
    const reasons = asArr<{ title: string; description: string }>(
      content.reasons,
    );
    return (
      <>
        <label>
          Eyebrow label
          <Input
            value={asStr(content.eyebrow)}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Heading
            <Input
              value={asStr(content.heading)}
              onChange={(e) => set("heading", e.target.value)}
            />
          </label>
          <label>
            Italic emphasis
            <Input
              value={asStr(content.headingEmphasis)}
              onChange={(e) => set("headingEmphasis", e.target.value)}
            />
          </label>
        </div>
        <label>
          Intro text
          <TextArea
            value={asStr(content.intro)}
            onChange={(v) => set("intro", v)}
          />
        </label>
        <CollapsibleList
          legend="Key reasons"
          items={reasons}
          getTitle={(r, idx) => `Reason 0${idx + 1}${r.title ? ` — ${r.title}` : ""}`}
          getConfirmName={(r, idx) => (r.title ? `"${r.title}"` : `Reason 0${idx + 1}`)}
          onRemove={(idx) =>
            set(
              "reasons",
              reasons.filter((_, i) => i !== idx),
            )
          }
          onAdd={() =>
            set("reasons", [...reasons, { title: "", description: "" }])
          }
          addLabel="Add reason"
          renderItem={(reason, idx) => (
            <>
              <label>
                Title
                <Input
                  value={reason.title}
                  placeholder="Title"
                  onChange={(e) => {
                    const next = [...reasons];
                    next[idx] = { ...reason, title: e.target.value };
                    set("reasons", next);
                  }}
                />
              </label>
              <label>
                Description
                <TextArea
                  rows={2}
                  value={reason.description}
                  placeholder="Description"
                  onChange={(v) => {
                    const next = [...reasons];
                    next[idx] = { ...reason, description: v };
                    set("reasons", next);
                  }}
                />
              </label>
            </>
          )}
        />
      </>
    );
  }

  if (sectionKey === "courses") {
    const fields = asArr<{
      title: string;
      question: string;
      subjects: string[];
      color: string;
    }>(content.fields);
    return (
      <>
        <label>
          Eyebrow label
          <Input
            value={asStr(content.eyebrow)}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Heading
            <Input
              value={asStr(content.heading)}
              onChange={(e) => set("heading", e.target.value)}
            />
          </label>
          <label>
            Italic emphasis
            <Input
              value={asStr(content.headingEmphasis)}
              onChange={(e) => set("headingEmphasis", e.target.value)}
            />
          </label>
        </div>
        <CollapsibleList
          legend="Subject areas"
          items={fields}
          getTitle={(f, idx) => f.title || `Field #${idx + 1}`}
          getConfirmName={(f, idx) => (f.title ? `"${f.title}"` : `Field #${idx + 1}`)}
          onRemove={(idx) =>
            set(
              "fields",
              fields.filter((_, i) => i !== idx),
            )
          }
          onAdd={() =>
            set("fields", [
              ...fields,
              { title: "", question: "", subjects: [], color: "#a8ccff" },
            ])
          }
          addLabel="Add subject area"
          renderItem={(field, idx) => (
            <>
              <div
                style={{
                  display: "grid",
                  gap: 8,
                  gridTemplateColumns: "1fr 80px",
                }}
              >
                <Input
                  value={field.title}
                  placeholder="Field title (e.g. Business)"
                  onChange={(e) => {
                    const next = [...fields];
                    next[idx] = { ...field, title: e.target.value };
                    set("fields", next);
                  }}
                />
                <Input
                  type="color"
                  value={field.color || "#a8ccff"}
                  aria-label="Card color"
                  onChange={(e) => {
                    const next = [...fields];
                    next[idx] = { ...field, color: e.target.value };
                    set("fields", next);
                  }}
                />
              </div>
              <Input
                value={field.question}
                placeholder="Engaging question"
                onChange={(e) => {
                  const next = [...fields];
                  next[idx] = { ...field, question: e.target.value };
                  set("fields", next);
                }}
              />
              <label>
                <span>Subjects (comma-separated)</span>
                <Input
                  value={(field.subjects ?? []).join(", ")}
                  placeholder="Finance, Marketing, Accounting"
                  onChange={(e) => {
                    const next = [...fields];
                    next[idx] = {
                      ...field,
                      subjects: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    set("fields", next);
                  }}
                />
              </label>
            </>
          )}
        />
      </>
    );
  }

  if (sectionKey === "scholarships") {
    const checklist = asArr<string>(content.checklist);
    return (
      <>
        <label>
          Eyebrow label
          <Input
            value={asStr(content.eyebrow)}
            onChange={(e) => set("eyebrow", e.target.value)}
          />
        </label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Heading
            <Input
              value={asStr(content.heading)}
              onChange={(e) => set("heading", e.target.value)}
            />
          </label>
          <label>
            Italic emphasis
            <Input
              value={asStr(content.headingEmphasis)}
              onChange={(e) => set("headingEmphasis", e.target.value)}
            />
          </label>
        </div>
        <label>
          Description
          <TextArea
            value={asStr(content.description)}
            onChange={(v) => set("description", v)}
          />
        </label>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            CTA button label
            <Input
              value={asStr(content.ctaLabel)}
              onChange={(e) => set("ctaLabel", e.target.value)}
            />
          </label>
          <label>
            Checklist heading
            <Input
              value={asStr(content.checklistTitle)}
              onChange={(e) => set("checklistTitle", e.target.value)}
            />
          </label>
        </div>
        <fieldset>
          <legend>Checklist items ({checklist.length})</legend>
          <div style={{ display: "grid", gap: 8 }}>
            {checklist.map((item, idx) => (
              <div
                key={idx}
                style={{ display: "flex", gap: 8, alignItems: "center" }}
              >
                <Input
                  value={item}
                  onChange={(e) => {
                    const next = [...checklist];
                    next[idx] = e.target.value;
                    set("checklist", next);
                  }}
                />
                <Confirm
                  name={item ? `"${item}"` : `Checklist item #${idx + 1}`}
                  onConfirm={async () => {
                    set(
                      "checklist",
                      checklist.filter((_, i) => i !== idx),
                    );
                  }}
                />
              </div>
            ))}
            <Button
              type="button"
              onClick={() => set("checklist", [...checklist, ""])}
            >
              <Plus /> Add checklist item
            </Button>
          </div>
        </fieldset>
      </>
    );
  }

  if (sectionKey === "application_process") {
    const steps = asArr<{ title: string; description: string; image: string }>(
      content.steps,
    );
    return (
      <>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Eyebrow label
            <Input
              value={asStr(content.eyebrow)}
              onChange={(e) => set("eyebrow", e.target.value)}
            />
          </label>
          <label>
            Heading
            <Input
              value={asStr(content.heading)}
              onChange={(e) => set("heading", e.target.value)}
            />
          </label>
        </div>
        <CollapsibleList
          legend="Steps"
          items={steps}
          getTitle={(s, idx) =>
            `Step ${String(idx + 1).padStart(2, "0")}${s.title ? ` — ${s.title}` : ""}`
          }
          getConfirmName={(s, idx) =>
            s.title ? `"${s.title}"` : `Step ${idx + 1}`
          }
          onRemove={(idx) =>
            set(
              "steps",
              steps.filter((_, i) => i !== idx),
            )
          }
          onAdd={() =>
            set("steps", [...steps, { title: "", description: "", image: "day" }])
          }
          addLabel="Add step"
          renderItem={(step, idx) => (
            <>
              <label>
                Step title
                <Input
                  value={step.title}
                  placeholder="Step title"
                  onChange={(e) => {
                    const next = [...steps];
                    next[idx] = { ...step, title: e.target.value };
                    set("steps", next);
                  }}
                />
              </label>
              <label>
                Step description
                <TextArea
                  rows={2}
                  value={step.description}
                  placeholder="Step description"
                  onChange={(v) => {
                    const next = [...steps];
                    next[idx] = { ...step, description: v };
                    set("steps", next);
                  }}
                />
              </label>
              <MediaUploadField
                label="Step image"
                value={
                  step.image.startsWith("/") || step.image.startsWith("http")
                    ? step.image
                    : `/landing/${step.image}.webp`
                }
                onChange={(url) => {
                  const next = [...steps];
                  next[idx] = { ...step, image: url };
                  set("steps", next);
                }}
                category="sections"
                guidance="Landscape 800 × 480 px WebP/JPG."
              />
            </>
          )}
        />
      </>
    );
  }

  if (sectionKey === "footer") {
    return (
      <>
        <label>
          Footer CTA eyebrow
          <Input
            value={asStr(content.ctaEyebrow)}
            onChange={(e) => set("ctaEyebrow", e.target.value)}
          />
        </label>
        <label>
          Footer CTA heading
          <Input
            value={asStr(content.ctaHeading)}
            onChange={(e) => set("ctaHeading", e.target.value)}
          />
        </label>
        <label>
          WhatsApp button label
          <Input
            value={asStr(content.ctaButtonLabel)}
            onChange={(e) => set("ctaButtonLabel", e.target.value)}
          />
        </label>
        <label>
          Newsletter heading
          <Input
            value={asStr(content.newsletterHeading)}
            onChange={(e) => set("newsletterHeading", e.target.value)}
          />
        </label>
        <label>
          Newsletter description
          <TextArea
            value={asStr(content.newsletterDescription)}
            onChange={(v) => set("newsletterDescription", v)}
          />
        </label>
      </>
    );
  }

  if (sectionKey === "office_contact") {
    const lines = asArr<string>(content.addressLines);
    return (
      <>
        <label>
          Office name
          <Input
            value={asStr(content.officeName)}
            onChange={(e) => set("officeName", e.target.value)}
          />
        </label>
        <fieldset>
          <legend>Address lines</legend>
          <div style={{ display: "grid", gap: 8 }}>
            {lines.map((line, idx) => (
              <div key={idx} style={{ display: "flex", gap: 8 }}>
                <Input
                  value={line}
                  onChange={(e) => {
                    const next = [...lines];
                    next[idx] = e.target.value;
                    set("addressLines", next);
                  }}
                />
                <Confirm
                  name={line ? `"${line}"` : `Address line #${idx + 1}`}
                  onConfirm={async () => {
                    set(
                      "addressLines",
                      lines.filter((_, i) => i !== idx),
                    );
                  }}
                />
              </div>
            ))}
            <Button
              type="button"
              onClick={() => set("addressLines", [...lines, ""])}
            >
              <Plus /> Add address line
            </Button>
          </div>
        </fieldset>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
          <label>
            Hotline display
            <Input
              value={asStr(content.hotlineDisplay)}
              onChange={(e) => set("hotlineDisplay", e.target.value)}
            />
          </label>
          <label>
            Hotline link (tel:)
            <Input
              value={asStr(content.hotlineHref)}
              onChange={(e) => set("hotlineHref", e.target.value)}
            />
          </label>
          <label>
            WhatsApp number
            <Input
              value={asStr(content.whatsappNumber)}
              onChange={(e) => set("whatsappNumber", e.target.value)}
            />
          </label>
          <label>
            Email
            <Input
              type="email"
              value={asStr(content.email)}
              onChange={(e) => set("email", e.target.value)}
            />
          </label>
          <label>
            Website display
            <Input
              value={asStr(content.websiteDisplay)}
              onChange={(e) => set("websiteDisplay", e.target.value)}
            />
          </label>
          <label>
            Website URL
            <Input
              value={asStr(content.websiteHref)}
              onChange={(e) => set("websiteHref", e.target.value)}
            />
          </label>
          <label>
            Facebook label
            <Input
              value={asStr(content.facebookLabel)}
              onChange={(e) => set("facebookLabel", e.target.value)}
            />
          </label>
          <label>
            Facebook URL
            <Input
              value={asStr(content.facebookHref)}
              onChange={(e) => set("facebookHref", e.target.value)}
            />
          </label>
          <label>
            Instagram label
            <Input
              value={asStr(content.instagramLabel)}
              onChange={(e) => set("instagramLabel", e.target.value)}
            />
          </label>
          <label>
            Instagram URL
            <Input
              value={asStr(content.instagramHref)}
              onChange={(e) => set("instagramHref", e.target.value)}
            />
          </label>
        </div>
      </>
    );
  }

  return (
    <label>
      Content (key / value fields)
      <TextArea
        rows={10}
        value={JSON.stringify(content, null, 2)}
        onChange={(raw) => {
          try {
            onChange(JSON.parse(raw) as Record<string, unknown>);
          } catch {
            // Keep editing until valid JSON
          }
        }}
      />
    </label>
  );
}
