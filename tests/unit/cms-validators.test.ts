import { describe, expect, it } from "vitest";
import {
  brandingSettingsSchema,
  createHeroSlideSchema,
  createPageSchema,
  isSafeUrl,
} from "@/modules/cms/validators";

describe("CMS validators", () => {
  it("allows safe relative, hash, and standard protocol URLs and blocks dangerous schemes", () => {
    expect(isSafeUrl("/")).toBe(true);
    expect(isSafeUrl("/events")).toBe(true);
    expect(isSafeUrl("/#courses")).toBe(true);
    expect(isSafeUrl("https://www.eduvion-global.com")).toBe(true);
    expect(isSafeUrl("mailto:info@eduvion-global.com")).toBe(true);
    expect(isSafeUrl("tel:+8801886111080")).toBe(true);

    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("vbscript:msgbox(1)")).toBe(false);
    expect(isSafeUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeUrl("//evil.example")).toBe(false);
  });

  it("validates branding settings including optional loader GIF", () => {
    const valid = brandingSettingsSchema.safeParse({
      siteName: "Eduvion Global",
      tagline: "Education & Migration Pathways",
      logoLightUrl: "/landing/eduvion-global-light.svg",
      logoDarkUrl: "/landing/eduvion-global.png",
      faviconUrl: "/favicon.ico",
      loaderUrl: "",
      loaderEnabled: false,
    });
    expect(valid.success).toBe(true);

    const bad = brandingSettingsSchema.safeParse({
      siteName: "Eduvion",
      tagline: "",
      logoLightUrl: "javascript:alert(1)",
      logoDarkUrl: "/logo.png",
      faviconUrl: "/favicon.ico",
      loaderUrl: "",
      loaderEnabled: false,
    });
    expect(bad.success).toBe(false);
  });

  it("validates custom page slugs and hero slides", () => {
    expect(
      createPageSchema.safeParse({
        title: "Events",
        slug: "events",
        url: "/events",
      }).success,
    ).toBe(true);

    expect(
      createPageSchema.safeParse({
        title: "Bad Page",
        slug: "Bad Slug!",
        url: "/bad",
      }).success,
    ).toBe(false);

    expect(
      createHeroSlideSchema.safeParse({
        country: "Malaysia",
        city: "Kuala Lumpur",
        imageUrl: "/landing/malaysia.webp",
      }).success,
    ).toBe(true);
  });
});
