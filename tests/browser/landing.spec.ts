import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Use a real production route with a deliberately unreachable, isolated database.
test("unavailable database returns a sanitised non-cacheable response", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(503);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toEqual({ status: "unhealthy" });
});

// Verify each destination updates both the actual image and the outgoing draft.
test("destination choices update skyline and WhatsApp", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Ambition",
  );
  for (const [name, city] of [
    ["Canada", "Toronto"],
    ["United Kingdom", "London"],
    ["New Zealand", "Auckland"],
    ["Australia", "Sydney"],
  ]) {
    const option = page
      .locator("#destinations")
      .getByRole("button", { name, exact: true });
    await option.click();
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".status")).toContainText(city);
    const photo = page.locator(".view img");
    await expect(photo).toHaveAttribute(
      "src",
      new RegExp(city.toLowerCase() + ".webp"),
    );
    await photo.evaluate((img) => (img as HTMLImageElement).decode());
    const url = new URL(
      (await page
        .getByRole("link", { name: "Start your journey" })
        .getAttribute("href"))!,
    );
    expect(url.pathname).toBe("/8801886111080");
    expect(url.host).toBe("wa.me");
    expect(url.searchParams.get("text")).toContain(name);
  }
  expect(errors).toEqual([]);
});

// Cover the previous city/logo collision and broken or inaccessible assets.
test("all eleven institution logos load with unique names", async ({
  page,
}) => {
  await page.goto("/");
  const marks = page.locator(".belt > div").first().locator("img");
  await expect(marks).toHaveCount(11);
  const names = await marks.evaluateAll(async (imgs) =>
    Promise.all(
      imgs.map(async (node) => {
        const img = node as HTMLImageElement;
        img.loading = "eager";
        await img.decode();
        return img.alt;
      }),
    ),
  );
  expect(new Set(names.filter(Boolean)).size).toBe(11);
  await expect(
    page.getByRole("img", { name: "University of Toronto" }),
  ).toHaveAttribute("src", /utoronto.webp/);
});

// Country buttons and map markers should always agree on the active region.
test("regional map highlights and resets a selected destination", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".reach b")).toHaveText(["14", "4", "6"]);
  for (const [name, count] of Object.entries({
    Oceania: 2,
    "North America": 2,
    Europe: 6,
    Asia: 4,
  })) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".countryList button")).toHaveCount(count);
    await expect(page.locator(".projection .pulse")).toHaveCount(count);
  }
  const japan = page.getByRole("button", { name: "Japan" });
  await japan.click();
  await expect(page.locator(".projection .pulse")).toHaveCount(1);
  await japan.click();
  await expect(page.locator(".projection .pulse")).toHaveCount(4);
});

// Keyboard users must reach disclosure contents without relying on hover.
test("courses, scholarship and FAQ disclosures", async ({ page }) => {
  await page.goto("/");
  await page.locator(".subjects summary").nth(1).press("Enter");
  await expect(
    page.getByRole("link", { name: "Ask about Computing" }),
  ).toBeVisible();
  await expect(page.locator(".letter li")).toHaveCount(3);
  const faq = page.locator(".questions details").nth(1);
  await faq.locator("summary").press("Enter");
  await expect(faq.locator("p")).toBeVisible();
  await faq.locator("summary").press("Enter");
  await expect(faq.locator("p")).toBeHidden();
});

// Exercise client navigation and verify email drafts without contacting external services.
test("service deep links, navigation and shared contact routes", async ({
  page,
}) => {
  await page.goto("/");
  const links = await page
    .locator(".serviceLinks a")
    .evaluateAll((nodes) => nodes.map((a) => (a as HTMLAnchorElement).hash));
  await page.getByRole("link", { name: "Visa support", exact: true }).click();
  await expect(page).toHaveURL(/services#visa$/);
  await expect(page.locator("#visa")).toBeInViewport();
  expect(links).toHaveLength(9);
  for (const hash of links) await expect(page.locator(hash)).toHaveCount(1);
  for (const href of [
    "tel:+8801886111080",
    "mailto:info@eduvion-global.com",
    "https://www.facebook.com/eduvionglobal",
    "https://www.instagram.com/eduvion.global/",
    "https://www.eduvion-global.com/",
  ]) {
    await expect(page.locator('footer:visible a[href="' + href + '"]')).toHaveCount(1);
  }
  const newsletter = page.locator(".newsletter");
  await newsletter.getByLabel("Email address").fill("student@example.com");
  await newsletter.getByRole("button", { name: "Subscribe" }).click();
  await expect(newsletter.getByRole("status")).toContainText(
    "isn’t connected yet",
  );
  await page.locator("footer").getByRole("link", { name: "Home" }).click();
  // Wait for the new header before Playwright can select the outgoing Services link.
  await expect(page).toHaveURL("/");
  await expect(page.locator("#home")).toBeVisible();
  await page.getByRole("navigation").getByText("Services").click();
  await expect(page).toHaveURL(/\/services$/);
});

// The previous scroll trigger lost its navy background exactly at the bottom.
test("footer keeps the floating navigation and back-to-top shortcut", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("header")).toHaveClass(/floating/);
  await expect(page.locator("header")).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("header")).not.toHaveClass(/floating/);
});

// Check real motion separately so visual snapshots remain deterministic.
test("scrolling reverses the three reasons and resolves the checklist", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const track = page.locator(".reasonTrack.sequenced");
  await expect(track).toBeAttached();
  const travel = await track.evaluate(
    (el) =>
      (el.getBoundingClientRect().height -
        el.querySelector(".reasons")!.getBoundingClientRect().height) /
      innerHeight,
  );
  expect(travel).toBeCloseTo(0.98, 2);
  for (const index of [0, 1, 2, 1]) {
    await track.evaluate(
      (el, i) =>
        window.scrollBy({
          top:
            el.getBoundingClientRect().top -
            95 +
            ((i + 0.45) / 3) * innerHeight * 0.98,
          behavior: "instant",
        }),
      index,
    );
    const pinnedTop = await page.locator(".reasons").evaluate(
      (element) => element.getBoundingClientRect().top,
    );
    expect(pinnedTop).toBe(95);
    await expect(page.locator(".reasons li p").nth(index)).toHaveCSS(
      "opacity",
      "1",
    );
  }
  await page.locator(".funding").scrollIntoViewIfNeeded();
  await expect(page.locator(".cipher").last()).toHaveCSS("opacity", "1", {
    timeout: 8000,
  });
  await expect
    .poll(() =>
      page
        .locator(".cipher")
        .evaluateAll((nodes) =>
          nodes.every(
            (n) => n.textContent === n.previousElementSibling?.textContent,
          ),
        ),
    )
    .toBe(true);
});

// Protect common widths and check the narrow navigation in reduced motion.
for (const width of [320, 390, 768, 1440]) {
  test("layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    const logo = page.locator("header img");
    await logo.evaluate((img: HTMLImageElement) => img.decode());
    await expect(logo).toHaveAttribute("alt", /Education & Migration Pathways/);
    await expect(logo).toHaveAttribute("src", /eduvion-global-light\.svg/);
    await expect(page.locator(".siteBrand")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    expect((await page.locator(".siteBrand").boundingBox())?.width).toBeGreaterThanOrEqual(138);
    expect((await logo.boundingBox())?.width).toBeGreaterThanOrEqual(138);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    // Check the rendered link positions across desktop and mobile.
    const links = await page.locator(".exploreLinks a").evaluateAll((items) =>
      items.map((item) => {
        const { x, y } = item.getBoundingClientRect();
        return { x, y };
      }),
    );
    expect(links).toHaveLength(8);
    expect(new Set(links.map(({ x }) => x)).size).toBe(2);
    expect(new Set(links.map(({ y }) => y)).size).toBe(4);
    await expect(page.locator(".belt")).toHaveCSS("animation-name", "none");
    if (width < 900) {
      const menu = page.getByRole("button", { name: "Toggle menu" });
      await menu.click();
      await expect(page.getByRole("navigation")).toBeVisible();
      await menu.press("Escape");
      await expect(page.getByRole("navigation")).toBeHidden();
    }
  });
}

// Restrict automated checks to WCAG A/AA rules and return small, actionable failures.
for (const path of ["/", "/services"]) {
  test("@a11y WCAG " + path, async ({ page }) => {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      ]),
    ).toEqual([]);
  });
}

// Capture the first viewport only after the web font and hero photo are ready.
for (const width of [390, 1440]) {
  test("@visual hero " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page
      .locator(".view img")
      .evaluate((img) => (img as HTMLImageElement).decode());
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot("hero-" + width + ".png", {
      animations: "disabled",
      maxDiffPixelRatio: 0.002,
    });
  });
}

test("shared banner links keep the curved hover animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const route of ["/about", "/services"]) {
    await page.goto(route);
    const action = page.getByRole("link", { name: "Talk to a counsellor", exact: true });
    await expect(action).toHaveAttribute("href", "#contact");
    const wave = () => action.evaluate((element) => {
      const style = getComputedStyle(element, "::before");
      return {
        offset: new DOMMatrix(style.transform).m42,
        duration: style.transitionDuration,
      };
    });
    expect((await wave()).duration).toBe("0.58s");
    expect((await wave()).offset).toBeGreaterThan(0);
    await action.hover();
    await expect.poll(async () => (await wave()).offset).toBe(0);
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await wave()).offset).toBeGreaterThan(0);
  }
});

for (const [width, height] of [[375, 667], [768, 874], [1440, 900], [1755, 965]]) {
  test(`Why Eduvion spacing at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator(".reasons");
    if (width > 900) {
      await expect(section).toHaveCSS("position", "sticky");
      await expect(section).toHaveCSS("top", "95px");
    } else {
      await expect(section).toHaveCSS("position", "static");
    }
    const gap = await section.evaluate((el) =>
      el.querySelector(".label")!.getBoundingClientRect().top -
      el.getBoundingClientRect().top,
    );
    expect(gap).toBeGreaterThanOrEqual(80);
    expect(gap).toBeLessThanOrEqual(100);
  });
}

test("Why Eduvion releases with a compact gap before Reach", async ({ page }) => {
  await page.setViewportSize({ width: 1755, height: 965 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const track = page.locator(".reasonTrack.sequenced");
  await expect(track).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
  await track.evaluate((el) => window.scrollBy({
    top: el.getBoundingClientRect().top - 95 + innerHeight * 0.98 + 40,
    behavior: "instant",
  }));
  await expect(track.locator("li p").last()).toHaveCSS("opacity", "1");
  const { gap, top } = await track.evaluate((el) => {
    const contentEnd = Math.max(...Array.from(el.querySelectorAll(".reasons > *"),
      (child) => child.getBoundingClientRect().bottom));
    return {
      gap: document.querySelector(".reach")!.getBoundingClientRect().top - contentEnd,
      top: el.querySelector(".reasons")!.getBoundingClientRect().top,
    };
  });
  expect(Math.abs(top - 55)).toBeLessThan(2);
  expect(gap).toBeGreaterThanOrEqual(80);
  expect(gap).toBeLessThanOrEqual(100);
});

test.describe("mobile navigation", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 874 } });

  test("About toggles independently and resets when the menu closes", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Toggle menu" });
    const about = page.getByRole("button", { name: "About us" });
    const submenu = page.locator(".navMenu");
    await menu.tap();
    await expect(submenu).toBeHidden();
    await expect(about).toHaveAttribute("aria-expanded", "false");
    await about.tap();
    await expect(about).toHaveAttribute("aria-expanded", "true");
    await expect(submenu.getByRole("link", { name: "Who we are" })).toBeVisible();
    await expect(submenu.locator('a[href="/about"]')).toBeVisible();
    await about.tap();
    await expect(submenu).toBeHidden();
    await about.tap();
    await menu.tap();
    await menu.tap();
    await expect(submenu).toBeHidden();
    await about.press("Enter");
    await expect(submenu).toBeVisible();
    await about.press("Escape");
    await expect(page.getByRole("navigation")).toBeHidden();
    await menu.tap();
    await about.tap();
    await submenu.getByRole("link", { name: "Our goals" }).tap();
    await expect(page).toHaveURL(/about#goals$/);
    await expect(page.getByRole("navigation")).toBeHidden();
  });
});

test("desktop About remains a link with hover and keyboard access", async ({ page }) => {
  await page.goto("/");
  const about = page.getByRole("link", { name: "About us", exact: true });
  const first = page.getByRole("link", { name: "Who we are" });
  await expect(about).toHaveAttribute("href", "/about");
  await expect(first).toBeHidden();
  await about.hover();
  await expect(first).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(first).toBeHidden();
  await about.focus();
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
});
