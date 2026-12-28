import { test, expect } from "@playwright/test";
import { services } from "../../src/frontend/modules/services/content/catalog";

test("the service index tracks nine deep links and their enquiry drafts", async ({ page }) => {
  await page.goto("/services");
  const index = page.locator(".serviceStages");
  await expect(index.getByRole("link")).toHaveCount(9);
  await expect(page.locator(".servicePanel")).toHaveCount(9);
  for (const [id, name] of services) {
    const link = index.getByRole("link", { name, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp("#" + id + "$"));
    await expect(link).toHaveAttribute("aria-current", "location");
    const panel = page.locator("#" + id);
    await expect(panel.getByRole("heading", { name, exact: true })).toBeInViewport();
    await expect(panel.locator("dt")).toHaveText(["What to bring", "What you’ll work on"]);
    const enquiry = panel.getByRole("link", { name: `Ask on WhatsApp about ${name}` });
    const draft = new URL((await enquiry.getAttribute("href"))!);
    expect(draft.origin + draft.pathname).toBe("https://wa.me/8801886111080");
    expect(draft.searchParams.get("text")).toContain(name);
  }
  await page.locator(".serviceIndex .migrationJump").click();
  await expect(page.locator("#migration-title")).toBeInViewport();
  const question = page.locator(".serviceQuestions details").first();
  await question.locator("summary").press("Enter");
  await expect(question.locator("p")).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("mobile service picker keeps selected service below both headers", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/services#visa");
  await expect(page.getByRole("link", { name: "Browse services" })).toBeVisible();
  const select = page.getByLabel("Jump to a service");
  await expect(select).toHaveValue("visa");
  for (const id of ["departure", "selection", "payments"]) {
    await select.selectOption(id);
    await expect(page).toHaveURL(new RegExp("#" + id + "$"));
    await expect(select).toHaveValue(id);
    const title = page.locator("#" + id + " h3");
    await expect(title).toBeInViewport();
    expect((await title.boundingBox())!.y).toBeGreaterThan((await select.boundingBox())!.y + (await select.boundingBox())!.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("services use smooth scrolling and reveal content on arrival", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  const panel = page.locator("#visa .servicePanelBody");
  await expect(panel).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: "Browse services" }).click();
  const visa = page.locator(".serviceStages").getByText("Visa support");
  await expect(visa).toBeInViewport();
  await visa.click();
  await expect(visa).toHaveAttribute("aria-current", "location");
  await expect(panel).toBeInViewport();
  await expect(panel).toHaveCSS("opacity", "1");
  await expect(page.locator("#visa .serviceArt")).not.toHaveCSS("transform", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator("#visa .serviceArt")).toHaveCSS("transform", "none");
});

test("sidebar jumps ease into a long move and fade the selected service", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services#counselling");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  const target = page.locator("#departure");
  const link = page.locator('.serviceStages a[href="#departure"]');
  await expect(link).toBeInViewport();
  const progress = await link.evaluate(async (el: HTMLAnchorElement) => {
    const start = scrollY;
    const distance = document.getElementById("departure")!.getBoundingClientRect().top - 118;
    el.click();
    await new Promise((resolve) => setTimeout(resolve, 320));
    return (scrollY - start) / distance;
  });
  expect(progress).toBeGreaterThan(0);
  expect(progress).toBeLessThan(0.4);
  await expect(page).toHaveURL(/#departure$/);
  await expect(link).toHaveAttribute("aria-current", "location");
  await expect.poll(async () => (await target.boundingBox())!.y).toBeCloseTo(118, 0);
  expect(await target.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThan(1);
  await expect(target).toHaveCSS("opacity", "1");
  await page.locator('.serviceStages a[href="#selection"]').press("Enter");
  await expect(page).toHaveURL(/#selection$/);
  await expect(page.locator("#selection h3")).toBeInViewport();
});

test("Migration Services has a separate homepage link, referral scope and enquiry", async ({ page }) => {
  await page.goto("/");
  await page.locator("#services").getByRole("link", { name: "Migration Services" }).click();
  await expect(page).toHaveURL(/\/services#migration-services$/);
  const section = page.getByRole("region", { name: "Migration Services" });
  await expect(section.getByRole("heading", { level: 2 })).toBeInViewport();
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Initial orientation", "Professional referrals",
  ]);
  await expect(section).toContainText("authorised professional");
  const link = section.getByRole("link", { name: "Ask on WhatsApp about Migration Services" });
  const draft = new URL((await link.getAttribute("href"))!);
  expect(draft.origin + draft.pathname).toBe("https://wa.me/8801886111080");
  expect(draft.searchParams.get("text")).toContain("Migration Services");
});

test("the mobile service guide links directly to Migration Services", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/services");
  await page.locator(".servicesIntro").getByRole("link", { name: "Migration Services" }).click();
  await expect(page.locator("#migration-title")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
