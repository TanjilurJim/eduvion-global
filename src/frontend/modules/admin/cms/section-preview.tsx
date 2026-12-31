"use client";

import { Monitor, Smartphone, Tablet } from "lucide-react";
import React, { useState } from "react";
import { Button } from "../admin-ui";

type ViewportMode = "desktop" | "tablet" | "mobile";

const WIDTH_BY_MODE: Record<ViewportMode, string> = {
  desktop: "100%",
  tablet: "680px",
  mobile: "360px",
};

function Eyebrow({ text, light = false }: { text: string; light?: boolean }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color: light ? "rgba(255,255,255,0.85)" : "#183b80",
      }}
    >
      <span
        style={{
          width: 20,
          height: 2,
          background: "#f58220",
          display: "inline-block",
        }}
      />
      {text || "Eyebrow"}
    </div>
  );
}

function asArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function asStr(val: unknown): string {
  return typeof val === "string" ? val : "";
}

export function SectionPreview({
  sectionKey,
  content,
}: {
  sectionKey: string;
  content: Record<string, unknown>;
}) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  const isDark = ["hero_copy", "scholarships", "footer"].includes(sectionKey);

  return (
    <div
      style={{
        borderRadius: 12,
        border: "1px solid var(--line)",
        background: "var(--surface)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "10px 14px",
          borderBottom: "1px solid var(--line)",
          background: "light-dark(#f8f9fc, #1b283c)",
          flexWrap: "wrap",
        }}
      >
        <strong style={{ fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--sub)" }}>
          Live Preview
        </strong>
        <div style={{ display: "flex", gap: 4 }}>
          {(
            [
              ["desktop", "Desktop", Monitor],
              ["tablet", "Tablet", Tablet],
              ["mobile", "Mobile", Smartphone],
            ] as const
          ).map(([mode, label, Icon]) => (
            <Button
              key={mode}
              type="button"
              onClick={() => setViewport(mode)}
              className={viewport === mode ? "primary" : undefined}
              style={{ minHeight: 30, padding: "0 10px", fontSize: 12 }}
              aria-pressed={viewport === mode}
            >
              <Icon size={13} />
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div
        style={{
          padding: 16,
          background: "light-dark(#e9eef6, #0d1626)",
          display: "flex",
          justifyContent: "center",
          overflowX: "auto",
        }}
      >
        <div
          style={{
            width: WIDTH_BY_MODE[viewport],
            maxWidth: "100%",
            borderRadius: 10,
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(10, 26, 56, 0.14)",
            background: isDark ? "linear-gradient(155deg, #0b1f44, #183b80)" : "#ffffff",
            color: isDark ? "#ffffff" : "#102a58",
            padding: viewport === "mobile" ? 18 : 26,
            fontFamily: '"Urbanist Variable", Arial, sans-serif',
            transition: "width 0.2s ease",
          }}
        >
          {/* Show line breaks as they will appear in the published text block. */}
          {sectionKey.startsWith("text-") && (
            <div style={{overflowWrap:"anywhere"}}>
              <h2>{asStr(content.heading)}</h2>
              <p style={{whiteSpace:"pre-line"}}>{asStr(content.body)}</p>
            </div>
          )}
          {sectionKey === "hero_copy" && (
            <div style={{ display: "grid", gap: 10 }}>
              <Eyebrow text={asStr(content.eyebrow)} light />
              <div
                style={{
                  fontSize: viewport === "mobile" ? 28 : 38,
                  fontWeight: 200,
                  lineHeight: 1.08,
                }}
              >
                {asStr(content.headlineTop)}
                <br />
                <em style={{ color: "#ff963e", fontWeight: 400 }}>
                  {asStr(content.headlineEmphasis)}
                </em>
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", maxWidth: 420, margin: 0 }}>
                {asStr(content.summary)}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                <span style={{ background: "#f58220", color: "#081e42", padding: "7px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                  {asStr(content.primaryCtaLabel) || "Start"}
                </span>
                <span style={{ border: "1px solid rgba(255,255,255,0.35)", color: "#fff", padding: "7px 14px", borderRadius: 999, fontSize: 12 }}>
                  {asStr(content.secondaryCtaLabel) || "Explore"}
                </span>
              </div>
            </div>
          )}

          {sectionKey === "featured_universities" && (
            <div style={{ display: "grid", gap: 14, textAlign: "center" }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#183b80",
                }}
              >
                {asStr(content.heading) || "Featured universities"}
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 18,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {asArray<{ name?: string; logoUrl?: string }>(content.items).map((u, i) => (
                  <div
                    key={i}
                    style={{
                      display: "grid",
                      placeItems: "center",
                      minWidth: viewport === "mobile" ? 90 : 112,
                      height: 46,
                    }}
                  >
                    {u.logoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={u.logoUrl}
                        alt={u.name || "University"}
                        style={{ maxHeight: 38, maxWidth: 110, objectFit: "contain" }}
                      />
                    ) : (
                      <span style={{ fontSize: 11, color: "#52647a" }}>{u.name || "Logo"}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {sectionKey === "faq" && (
            <div style={{ display: "grid", gap: 10 }}>
              <Eyebrow text={asStr(content.eyebrow)} />
              <div style={{ fontSize: viewport === "mobile" ? 22 : 28, fontWeight: 300 }}>
                {asStr(content.heading)}
              </div>
              <div style={{ display: "grid", gap: 8, marginTop: 4 }}>
                {asArray<{ question?: string; answer?: string }>(content.items).map((item, i) => (
                  <div
                    key={i}
                    style={{
                      borderBottom: "1px solid #dfe5ed",
                      paddingBottom: 8,
                    }}
                  >
                    <div style={{ fontWeight: 650, fontSize: 13, color: "#102a58" }}>
                      {item.question || "Untitled question"}
                    </div>
                    <div style={{ fontSize: 12, color: "#52647a", marginTop: 3 }}>
                      {item.answer || "Answer appears here."}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sectionKey === "why_eduvion" && (
            <div style={{ display: "grid", gap: 12 }}>
              <Eyebrow text={asStr(content.eyebrow)} />
              <div style={{ fontSize: viewport === "mobile" ? 22 : 28, fontWeight: 300 }}>
                {asStr(content.heading)}{" "}
                <em style={{ color: "#ff963e" }}>{asStr(content.headingEmphasis)}</em>
              </div>
              <p style={{ fontSize: 12.5, color: "#52647a", margin: 0 }}>{asStr(content.intro)}</p>
              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: viewport === "mobile" ? "1fr" : "repeat(3, 1fr)",
                }}
              >
                {asArray<{ title?: string; description?: string }>(content.reasons).map((r, i) => (
                  <div key={i} style={{ background: "#f6f8fb", borderRadius: 8, padding: 10 }}>
                    <div style={{ fontSize: 10, color: "#f58220", fontWeight: 700 }}>0{i + 1}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 3 }}>{r.title}</div>
                    <div style={{ fontSize: 11.5, color: "#52647a", marginTop: 3 }}>{r.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sectionKey === "courses" && (
            <div style={{ display: "grid", gap: 12 }}>
              <Eyebrow text={asStr(content.eyebrow)} />
              <div style={{ fontSize: viewport === "mobile" ? 22 : 28, fontWeight: 300 }}>
                {asStr(content.heading)}{" "}
                <em style={{ color: "#ff963e" }}>{asStr(content.headingEmphasis)}</em>
              </div>
              <div
                style={{
                  display: "grid",
                  gap: 10,
                  gridTemplateColumns: viewport === "mobile" ? "1fr" : "repeat(3, 1fr)",
                }}
              >
                {asArray<{ title?: string; question?: string; subjects?: string[]; color?: string }>(content.fields).map((f, i) => (
                  <div key={i} style={{ background: f.color || "#a8ccff", borderRadius: 10, padding: 12, color: "#0b1f44" }}>
                    <div style={{ fontWeight: 750, fontSize: 14 }}>{f.title}</div>
                    <div style={{ fontSize: 11.5, opacity: 0.85, marginTop: 2 }}>{f.question}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                      {(f.subjects ?? []).map((s, si) => (
                        <span key={si} style={{ background: "rgba(255,255,255,0.65)", padding: "2px 6px", borderRadius: 4, fontSize: 10 }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sectionKey === "scholarships" && (
            <div style={{ display: "grid", gap: 10 }}>
              <Eyebrow text={asStr(content.eyebrow)} light />
              <div style={{ fontSize: viewport === "mobile" ? 22 : 28, fontWeight: 300 }}>
                {asStr(content.heading)}{" "}
                <em style={{ color: "#ff963e" }}>{asStr(content.headingEmphasis)}</em>
              </div>
              <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.8)", margin: 0 }}>{asStr(content.description)}</p>
              <span style={{ justifySelf: "start", background: "#f58220", color: "#081e42", padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                {asStr(content.ctaLabel)}
              </span>
              <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 8, padding: 10, marginTop: 4 }}>
                <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#ffae65" }}>
                  {asStr(content.checklistTitle)}
                </div>
                <ul style={{ margin: "6px 0 0", paddingLeft: 16, fontSize: 12 }}>
                  {asArray<string>(content.checklist).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {sectionKey === "application_process" && (
            <div style={{ display: "grid", gap: 10 }}>
              <Eyebrow text={asStr(content.eyebrow)} />
              <div style={{ fontSize: viewport === "mobile" ? 22 : 28, fontWeight: 300 }}>
                {asStr(content.heading)}
              </div>
              <div style={{ display: "grid", gap: 8, gridTemplateColumns: viewport === "mobile" ? "1fr" : "1fr 1fr" }}>
                {asArray<{ title?: string; description?: string }>(content.steps).map((s, i) => (
                  <div key={i} style={{ background: "#f6f8fb", borderRadius: 8, padding: 10 }}>
                    <div style={{ fontSize: 10, color: "#183b80", fontWeight: 700 }}>
                      STEP {String(i + 1).padStart(2, "0")}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{s.title}</div>
                    <div style={{ fontSize: 11.5, color: "#52647a", marginTop: 2 }}>{s.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sectionKey === "footer" && (
            <div style={{ display: "grid", gap: 10 }}>
              <Eyebrow text={asStr(content.ctaEyebrow)} light />
              <div style={{ fontSize: viewport === "mobile" ? 22 : 28, fontWeight: 300 }}>
                {asStr(content.ctaHeading)}
              </div>
              <span style={{ justifySelf: "start", background: "#f58220", color: "#081e42", padding: "6px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                {asStr(content.ctaButtonLabel)}
              </span>
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.16)", paddingTop: 10, marginTop: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{asStr(content.newsletterHeading)}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)" }}>{asStr(content.newsletterDescription)}</div>
              </div>
            </div>
          )}

          {sectionKey === "office_contact" && (
            <div style={{ display: "grid", gap: 8, fontSize: 12.5 }}>
              <div style={{ fontWeight: 750, fontSize: 16 }}>{asStr(content.officeName)}</div>
              <div style={{ color: "#52647a" }}>
                {asArray<string>(content.addressLines).map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4, color: "#183b80", fontWeight: 600 }}>
                <span>{asStr(content.hotlineDisplay)}</span>
                <span>{asStr(content.email)}</span>
                <span>{asStr(content.websiteDisplay)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
