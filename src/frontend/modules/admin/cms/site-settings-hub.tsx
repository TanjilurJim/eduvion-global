"use client";

import {
  ChevronRight,
  FileText,
  HelpCircle,
  History,
  Image as ImageIcon,
  LayoutTemplate,
  ListTree,
  Palette,
} from "lucide-react";
import Link from "next/link";
import React from "react";

const SETTINGS_CARDS = [
  {
    href: "/admin/site-settings/branding",
    title: "Branding & Loader",
    description:
      "Update light & dark logos, site favicon, optional loader GIF, site name, tagline, and header CTA.",
    icon: Palette,
  },
  {
    href: "/admin/site-settings/navigation",
    title: "Navigation Bar",
    description:
      "Add, hide, reorder, and nest menu items (Parent → Child → Grandchild). Place registered pages anywhere.",
    icon: ListTree,
  },
  {
    href: "/admin/site-settings/pages",
    title: "Pages",
    description:
      "Edit page details, arrange custom page sections and preview saved layouts.",
    icon: FileText,
  },
  {
    href: "/admin/site-settings/hero",
    title: "Hero & Page Banners",
    description:
      "Manage home hero skyline slides (1920 × 1080 px) and inner page banners for About, Services, and Destinations (1920 × 640 px).",
    icon: ImageIcon,
  },
  {
    href: "/admin/site-settings/sections",
    title: "Website Sections",
    description:
      "Page-wise visual editors with live Desktop, Tablet, and Mobile preview — no JSON needed.",
    icon: LayoutTemplate,
  },
  {
    href: "/admin/site-settings/faqs",
    title: "FAQs",
    description:
      "Add, edit, and delete questions for the dedicated /faq page, Home page, or any other page.",
    icon: HelpCircle,
  },
  {
    href: "/admin/site-settings/archives",
    title: "Archives & History",
    description:
      "Every update automatically archives the previous version. Inspect, restore, or delete forever.",
    icon: History,
  },
] as const;

export function SiteSettingsHub() {
  return (
    <>
      <div className="eg-heading">
        <div>
          <h1>Site Settings</h1>
          <p>
            Choose an area to edit. Previous versions are archived automatically
            before every update or deletion.
          </p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gap: 18,
          gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
        }}
      >
        {SETTINGS_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="eg-panel"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 16,
                padding: 22,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div style={{ display: "grid", gap: 12 }}>
                <div className="eg-person">
                  <span>
                    <Icon size={18} />
                  </span>
                  <h2>{card.title}</h2>
                </div>
                <p>{card.description}</p>
              </div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontWeight: 650,
                  color: "var(--accent)",
                }}
              >
                Open {card.title}
                <ChevronRight size={16} />
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
