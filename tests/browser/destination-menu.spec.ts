import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Destinations opens on hover and keyboard focus and links to the overview", async ({ page }) => {
  await page.goto("/about");
  const trigger = page.getByRole("navigation").getByRole("link", { name: "Destinations", exact: true });
  const menu = page.locator("#destination-links");
  await trigger.hover();
  await expect(menu.locator(".destinationRows img")).toHaveCount(5);
  for (const [country, city] of [
    ["Australia", "Sydney"],
    ["New Zealand", "Auckland"],
    ["Canada", "Toronto"],
    ["Malaysia", "Kuala Lumpur"],
    ["Singapore", "Marina Bay"],
  ]) {
    const link = menu.getByRole("link", { name: country });
    await link.hover();
    await expect(link.locator("svg")).toBeVisible();
    await expect(menu.locator(".destinationPhoto")).toContainText(city);
    await menu.locator(".destinationPhoto img").evaluate((img: HTMLImageElement) => img.decode());
  }
  await page.mouse.move(0, 0);
  await expect(menu).toBeHidden();
  await trigger.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(menu.locator(".destinationPhoto")).toContainText("Auckland");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(page).toHaveURL(/\/destinations$/);
  // Check the visible banner itself because lower sections can reuse the same image URL.
  const banner = page.locator(".pageBannerBg:visible img");
  await expect(banner).toHaveAttribute("loading", "eager");
  await expect(banner).toHaveAttribute("fetchpriority", "high");
  await expect(page.locator(".countryIndex h3")).toHaveCount(6);
  await page.locator(".countryIndex").getByText("New Zealand", { exact: true }).click();
  await expect(page).toHaveURL(/\/destinations\/new-zealand$/);
  await expect(page.locator(".guideMap:visible .campusCard")).toHaveCount(8);
});

test("mobile menu opens expanded country guides from services", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 320, height: 700 } });
  await page.goto("/services");
  for (const [country, count, total] of [
    ["Canada", 8, 193], ["Australia", 11, 191], ["Malaysia", 5, 15],
    ["Singapore", 6, 29], ["New Zealand", 8, 36],
  ] as const) {
    await page.getByRole("button", { name: "Toggle menu" }).tap();
    await page.getByRole("button", { name: "Destinations" }).tap();
    const link = page.locator("#destination-links").getByRole("link", { name: country });
    await expect(link.locator("img")).toBeVisible();
    await link.tap();
    await expect(page.locator(".countryHeading:visible h3")).toHaveText(country);
    await expect(page.getByRole("navigation")).toBeHidden();
    await expect(page.locator(".guideMap:visible .campusCard")).toHaveCount(count);
    await expect(page.locator("#directory:visible [role=status]")).toContainText(`of ${total} entries`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  await page.close();
});

test("New Zealand guide filters the directory and switches country maps", async ({ page }) => {
  await page.goto("/destinations/new-zealand");
  await page.getByRole("button", { name: "Wellington, 1 university" }).click();
  await expect(page.locator(".campusCard[data-current=true]")).toContainText("Victoria University");
  await page.getByRole("button", { name: "Show more entries" }).click();
  await expect(page.locator("#directory li")).toHaveCount(16);
  await page.getByLabel("Provider type").selectOption("Institutes and polytechnics");
  await expect(page.locator("#directory:visible [role=status]")).toContainText("of 13 entries");
  const search = page.getByRole("searchbox");
  await search.fill("wintec");
  await expect(page.locator("#directory li")).toHaveCount(1);
  const draft = await page.locator("#directory li a").getAttribute("href");
  expect(new URL(draft!).searchParams.get("text")).toContain("Waikato Institute of Technology (Wintec) in New Zealand");
  await search.fill("Lincoln");
  await expect(page.locator("#directory:visible [role=status]")).toContainText("No matches");
  await page.locator(".guideCountries").getByText("Canada").click();
  await expect(page.locator(".countryHeading:visible h3")).toHaveText("Canada");
  await expect(page.locator(".countryHeading:visible")).toBeInViewport();
  await expect(search).toHaveValue("");
});

test("@a11y country guide", async ({ page }) => {
  await page.goto("/destinations/new-zealand");
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([]);
});

test("homepage Explore opens the matching guide without a self-link", async ({ page }) => {
  await page.goto("/");
  await page.locator(".countryList").getByText("New Zealand").click();
  await page.getByRole("link", { name: "Explore New Zealand" }).click();
  await expect(page).toHaveURL(/\/destinations\/new-zealand$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Study in New Zealand");
  await expect(page.locator(".guideMap .campusCard")).toHaveCount(8);
  await expect(page.getByRole("link", { name: "Explore New Zealand" })).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator(".guideAdvice h2").first()).toHaveCSS("opacity", "1");
});

test("overview and guide animate on scroll and respect changes to reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/destinations");
  const html = page.locator("html");
  await expect(html).toHaveClass(/lenis/);
  await page.mouse.wheel(0, 380);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(350);
  await expect(page.locator(".pageBannerBg:visible")).not.toHaveCSS("transform", "none");
  await page.locator(".countryIndex").getByText("Canada", { exact: true }).click();
  await expect(page).toHaveURL(/\/destinations\/canada$/);
  await expect(page.getByRole("heading", { level: 1, name: "Study in Canada." })).toBeInViewport();
  await expect(html).toHaveClass(/lenis/);
  const heading = page.locator(".countryDirectory h2");
  await expect(heading).toHaveCSS("opacity", "0");
  await page.locator(".guideCountries").getByText("Search directory").click();
  await expect(heading).toBeInViewport();
  await expect(heading).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(html).not.toHaveClass(/lenis/);
  await expect(page.locator(".pageBannerBg:visible")).toHaveCSS("transform", "none");
  await expect(page.locator(".guideQuestions h2")).toHaveCSS("opacity", "1");
});

test("each desktop advice card waits for further scrolling after the heading", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/destinations/australia");
  const cards = page.locator(".adviceGrid article");
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toHaveCSS("opacity", "0");

  async function moveRowTo(fraction: number) {
    await cards.first().evaluate((card, position) => {
      window.scrollBy({
        top: card.getBoundingClientRect().top - innerHeight * position,
        behavior: "instant",
      });
    }, fraction);
  }

  await moveRowTo(0.94);
  await expect(page.locator(".guideAdvice h2").first()).toHaveCSS("opacity", "1");
  for (const [index, position] of [0.78, 0.57, 0.36].entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveCSS("opacity", "0");
    const offset = await card.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41);
    expect(offset).toBeGreaterThan(0);
    await moveRowTo(position);
    await expect(card).toHaveCSS("opacity", "1");
    await expect(card).toHaveCSS("transform", "none");
    for (let i = 0; i < 3; i++) {
      await expect(cards.nth(i)).toHaveCSS("opacity", i <= index ? "1" : "0");
    }
  }
});

for (const path of ["/", "/destinations/australia"]) {
  test(`FAQ answers fade in and out on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(path);
    const faq = page.locator(".faqItem").nth(1);
    await faq.scrollIntoViewIfNeeded();
    await expect(faq).toHaveCSS("opacity", "1");
    for (const open of [true, false]) {
      const samples = await faq.evaluate(async (item) => {
        const answer = () => getComputedStyle(item, "::details-content");
        const values = [Number(answer().opacity)];
        item.querySelector("summary")!.click();
        for (let i = 0; i < 60; i++) {
          await new Promise(requestAnimationFrame);
          const opacity = Number(answer().opacity);
          if (answer().contentVisibility === "visible" || opacity === 0) values.push(opacity);
          if (opacity !== values[0] && (opacity === 1 || opacity === 0)) break;
        }
        return values;
      });
      expect(samples[0]).toBe(open ? 0 : 1);
      expect(samples.some((value) => value > 0 && value < 1)).toBe(true);
      expect(samples.at(-1)).toBe(open ? 1 : 0);
      await expect(faq.locator("p")).toBeVisible({ visible: open });
    }
  });
}

test("stacked advice waits for each card and stays within the mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/destinations/australia");
  const cards = page.locator(".adviceGrid article");
  await expect(cards.first()).toHaveCSS("opacity", "0");
  await cards.first().evaluate((card) => {
    window.scrollBy({ top: card.getBoundingClientRect().top - 360, behavior: "instant" });
  });
  await expect(cards.first()).toHaveCSS("opacity", "1");
  await expect(cards.nth(1)).toHaveCSS("opacity", "0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cards.last()).toHaveCSS("opacity", "1");
  await expect(cards.last()).toHaveCSS("transform", "none");
});

test("all five country pills and Search directory share the wave", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/destinations/australia");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(0, 0);
  const pills = page.locator(".guideCountries a");
  await expect(pills).toHaveCount(6);
  const active = pills.first();
  const search = pills.last();
  const wave = (index: number) => pills.nth(index).evaluate((el) => {
    const style = getComputedStyle(el, "::before");
    return {
      offset: new DOMMatrix(style.transform).m42,
      duration: style.transitionDuration,
      fill: style.backgroundColor,
    };
  });
  for (let i = 0; i < 6; i++) {
    await expect.poll(async () => (await wave(i)).offset).toBeGreaterThan(0);
    const rest = await wave(i);
    expect(rest.duration).toBe("0.58s");
    expect(rest.fill).toBe("rgb(245, 130, 32)");
  }
  await active.hover();
  await expect.poll(async () => (await wave(0)).offset).toBe(0);
  await expect(active).toHaveCSS("color", "rgb(8, 30, 66)");
  await page.mouse.move(0, 0);
  await expect(active).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(active).toHaveCSS("background-color", "rgb(16, 42, 88)");
  await pills.nth(4).press("Tab");
  await expect(search).toBeFocused();
  await expect.poll(async () => (await wave(5)).offset).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await wave(5)).duration).toBe("0s");
});
