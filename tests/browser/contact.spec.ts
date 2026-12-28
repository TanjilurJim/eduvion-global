import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("contact form uses a single Send button and combines topic and destination into the subject", async ({
  page,
}) => {
  await page.goto("/contact");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Contact" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  const composer = page.locator("#consultation");
  await expect(composer.locator("form")).toHaveAttribute("method", "post");
  await expect(composer.getByRole("link", { name: /Open WhatsApp/i })).toHaveCount(0);
  await expect(composer.getByRole("link", { name: /Open email/i })).toHaveCount(0);
  await expect(composer).not.toContainText("Dhaka student");
  await expect(composer.getByRole("button", { name: "Copy draft" })).toHaveCount(0);

  await composer.getByRole("button", { name: "Migration" }).click();
  await expect(composer.getByLabel("How can we help?")).toHaveValue("Migration Services");
  await expect(composer.locator(".enquirySubject")).toContainText("Migration Services — Still deciding");

  await composer.getByLabel("Your name").fill("Amina Rahman");
  await composer.getByLabel("Email address").fill("amina@example.com");
  await composer.getByLabel("Phone or WhatsApp").fill("+8801700000000");
  await composer.getByLabel("How can we help?").selectOption("Visa support");
  await composer.getByLabel("Preferred destination").selectOption("Australia");
  await composer.getByLabel("Your message").fill("Looking for intake guidance for next semester.");

  await expect(composer.locator(".enquirySubject")).toContainText("Visa support — Australia");

  // Exercise the real server route without mail credentials configured (honest 503).
  await composer.getByRole("button", { name: "Send message" }).click();
  await expect(composer.getByRole("status")).toContainText("isn’t connected yet");
  await expect(composer.getByRole("status")).toContainText("info@eduvion-global.com");

  // Verify the client payload and success UX when the API reports delivery succeeded.
  let submitted: Record<string, string> | undefined;
  await page.route("**/api/contact", async (route) => {
    submitted = route.request().postDataJSON() as Record<string, string>;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ sent: true, subject: "Visa support — Australia" }),
    });
  });

  await composer.getByRole("button", { name: "Send message" }).click();
  await expect(composer.getByRole("status")).toContainText("Message sent");
  await expect(composer.getByRole("status")).toContainText("Visa support — Australia");
  expect(submitted).toMatchObject({
    name: "Amina Rahman",
    email: "amina@example.com",
    topic: "Visa support",
    country: "Australia",
  });
});

test("paper plane stays positioned at the right end of the flight arc after entrance", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/contact");
  // Wait for the entrance tween (delay 0.55s + duration 0.9s) to finish and clearProps to run.
  await page.waitForTimeout(1900);
  const { dotX, planeX } = await page.evaluate(() => {
    const svg = document.querySelector(".contactFlight")!;
    const dot = svg.querySelector("circle")!.getBoundingClientRect();
    const plane = svg.querySelector(".contactFlightPlane")!.getBoundingClientRect();
    return { dotX: dot.x, planeX: plane.x };
  });
  expect(planeX - dotX).toBeGreaterThan(220);
});

test("contact page exposes verified office details, map, FAQs and copy feedback", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/contact");

  const channels = page.locator(".contactChannels");
  await expect(channels.locator('a[href="tel:+8801886111080"]')).toHaveCount(2);
  await expect(channels.locator('a[href="mailto:info@eduvion-global.com"]')).toHaveCount(2);
  await expect(channels.locator('a[href="https://www.facebook.com/eduvionglobal"]')).toHaveCount(1);
  await expect(channels.locator('a[href="https://www.instagram.com/eduvion.global/"]')).toHaveCount(1);

  for (const name of ["Facebook", "Instagram"]) {
    const social = channels.getByRole("link", { name });
    await expect(social.locator("svg")).toBeVisible();
    await expect(social).toHaveAttribute("target", "_blank");
  }
  await expect(channels.getByRole("link", { name: "Chat on WhatsApp" })).toHaveAttribute(
    "href", /^https:\/\/wa\.me\/8801886111080\?text=/,
  );

  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(
    "info@eduvion-global.com",
  );

  const office = page.locator("#office");
  await expect(office).toContainText("Crystal Palace");
  await expect(office.locator("iframe")).toHaveAttribute(
    "title",
    /Crystal Palace, Dhaka/i,
  );
  const directions = office.getByRole("link", { name: "Get directions" });
  expect(await directions.getAttribute("href")).toContain("Crystal%20Palace");

  const faq = page.locator(".contactQuestions details").first();
  await faq.locator("summary").press("Enter");
  await expect(faq.locator("p")).toBeVisible();
  await faq.locator("summary").press("Enter");
  await expect(faq.locator("p")).toBeHidden();
});

test("contact page fits 320px screens and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/contact");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("contact topics and send action adapt to the form width", async ({ page }) => {
  await page.goto("/contact");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const form = page.locator("#consultation");
    const rows = await form.getByRole("group", { name: "Quick topic" })
      .getByRole("button").evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().top));
    expect(new Set(rows).size).toBe(width === 1440 ? 1 : 2);
    const subject = await form.locator(".enquirySubject").boundingBox();
    const send = await form.getByRole("button", { name: "Send message" }).boundingBox();
    if (!subject || !send) throw new Error("Missing enquiry actions");
    if (width === 1440) expect(send.x).toBeGreaterThan(subject.x + subject.width);
    else expect(send.y).toBeGreaterThan(subject.y + subject.height);
    expect(await form.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("header CTA routes to the consultation desk", async ({ page }) => {
  await page.goto("/");
  await page.locator("header").getByRole("link", { name: "Book a consultation" }).click();
  await expect(page).toHaveURL(/\/contact#consultation$/);
  await expect(page.locator("#consultation")).toBeInViewport();
});

test("@a11y WCAG /contact", async ({ page }) => {
  await page.goto("/contact");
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
