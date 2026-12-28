import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Australian city markers connect to cards and preserve keyboard navigation", async ({
  page,
}) => {
  await page.goto("/");
  const country = page.locator(".countryList").getByText("Australia");
  await country.click();
  const back = page.getByRole("button", { name: "Back to Oceania" });
  await expect(back).toBeFocused();
  const cards = page.locator(".campusCard");
  await expect(cards).toHaveCount(9);
  const sydney = page.getByRole("button", { name: "Sydney, 3 universities" });
  const melbourne = page.getByRole("button", {
    name: "Melbourne, 2 universities",
  });
  await expect(sydney).toHaveAttribute("aria-pressed", "true");
  await melbourne.hover();
  await expect(page.locator('.campusCard[data-active="true"]')).toHaveCount(2);
  await melbourne.click();
  await page.mouse.move(0, 0);
  await expect(page.locator('.campusCard[data-active="true"]')).toContainText(
    "Swinburne",
  );
  await melbourne.press("Enter");
  await expect(page.locator('.campusCard[data-active="true"]')).toContainText(
    "RMIT",
  );
  await cards.first().hover();
  await expect(sydney).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".campusConnector path")).toHaveAttribute(
    "d",
    /^M.+C/,
  );
  await expect(cards.first().locator(".campusWebsite")).toHaveAttribute(
    "href",
    "https://www.sydney.edu.au/",
  );
  await expect(page.locator(".cityMarker").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  const audit = await new AxeBuilder({ page })
    .include(".regions")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations.map((v) => v.id)).toEqual([]);
  await back.click();
  await expect(country).toBeFocused();
  await expect(page.locator(".projection .pulse")).toHaveCount(2);
});

test("city markers animate after zoom and reset between regions", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".countryList").getByText("New Zealand").click();
  await expect(page.locator(".projection")).toHaveCSS(
    "transition-duration",
    "0.7s",
  );
  await expect(page.locator(".cityMarker").first()).toHaveCSS(
    "animation-name",
    "campus-blip",
  );
  await expect(page.locator(".campusCard")).toHaveCount(5);
  await page.locator(".regionTabs").getByText("North America").click();
  await expect(page.locator(".campusCard")).toHaveCount(0);
  await page.locator(".countryList").getByText("Canada").click();
  await expect(page.locator(".cityLabel")).toHaveCount(6);
  await page.locator(".cityLabel").getByText("Montréal").click();
  await expect(page.locator(".mapCaption")).toHaveText("McGill University");
  await page.locator(".regionTabs").getByText("Oceania").click();
  await expect(page.locator(".countryList button")).toHaveCount(2);
});

for (const width of [320, 375, 768, 1024]) {
  test.describe("touch at " + width, () => {
    test.use({
      viewport: { width, height: 874 },
      hasTouch: true,
      isMobile: true,
    });
    test("the university carousel swipes independently of the region", async ({
      page,
    }) => {
      await page.goto("/");
      await page.locator(".countryList").getByText("New Zealand").tap();
      const rail = page.locator(".universityRail");
      await rail.scrollIntoViewIfNeeded();
      const box = (await rail.boundingBox())!;
      const client = await page.context().newCDPSession(page);
      for (let i = 0; i <= 6; i++) {
        await client.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchStart" : "touchMove",
          touchPoints: [
            {
              x: box.x + box.width * (0.82 - i * 0.1),
              y: box.y + box.height / 2,
            },
          ],
        });
      }
      await client.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await expect(
        page.locator('.cityLabel[aria-pressed="true"]'),
      ).not.toHaveText("Hamilton");
      await expect(page.locator(".countryHeading h3")).toHaveText(
        "New Zealand",
      );
      await page.getByRole("button", { name: "Show Massey University" }).tap();
      await expect(
        page.locator('.cityLabel[aria-pressed="true"]'),
      ).toContainText("Palmerston North");
      await expect(
        page.locator(".campusCard").filter({ hasText: "Massey University" }),
      ).toBeInViewport({ ratio: 0.95 });
      await page
        .getByRole("button", { name: "Show University of Otago" })
        .tap();
      await expect(page.locator(".campusCard").last()).toBeInViewport({
        ratio: 0.95,
      });
      await page.getByRole("button", { name: "Next university" }).tap();
      await expect(page.locator(".campusCard").first()).toBeInViewport({
        ratio: 0.95,
      });
      await expect(page.locator(".cityLabel").first()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await expect(page.locator(".cityDot")).toHaveCount(5);
      expect(
        await page.locator(".cityDot").evaluateAll((dots) =>
          dots.every((dot) => {
            const { x, y, width, height } = dot.getBoundingClientRect();
            return (
              document.elementFromPoint(x + width / 2, y + height / 2) === dot
            );
          }),
        ),
      ).toBe(true);
    });
  });
}

function whatsappMessage(href: string) {
  const link = new URL(href);
  expect(link.origin + link.pathname).toBe("https://wa.me/8801886111080");
  return link.searchParams.get("text");
}

for (const width of [320, 768, 1440]) {
  test(`city coverage and both WhatsApp drafts at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 940 });
    await page.goto("/");
    const countries = [
      ["Oceania", "Australia", 9, 6],
      ["Oceania", "New Zealand", 5, 5],
      ["North America", "Canada", 6, 6],
      ["Asia", "Malaysia", 4, 4],
      ["Asia", "Singapore", 4, 1],
    ] as const;
    for (const [region, country, count, cities] of countries) {
      await page.locator(".regionTabs").getByText(region).click();
      await page.locator(".countryList").getByText(country).click();
      const atlas = page.locator(".atlas");
      await expect(atlas.locator(".campusCard")).toHaveCount(count);
      await expect(atlas.locator(".cityLabel")).toHaveCount(cities);
      const explore = atlas.getByRole("link", { name: "Explore " + country });
      await expect(explore).toBeVisible();
      await expect(explore).toHaveText("Explore");
      await expect(explore).toHaveCSS("border-top", "1px solid rgb(255, 174, 101)");
      const summary = await explore.evaluate((link) => {
        const count = link.previousElementSibling!.getBoundingClientRect();
        const action = link.getBoundingClientRect();
        return {
          width: action.width,
          aligned: Math.abs(count.y + count.height / 2 - action.y - action.height / 2) < 1,
        };
      });
      expect(summary.width).toBeLessThan(90);
      expect(summary.aligned).toBe(true);
      await expect(explore).toHaveAttribute("href", "/destinations/" + country.toLowerCase().replaceAll(" ", "-"));
      const general = await atlas
        .getByRole("link", { name: "Chat on WhatsApp" })
        .getAttribute("href");
      expect(whatsappMessage(general!)).toContain("studying in " + country);
      const links = await atlas.locator(".campusCard").evaluateAll((cards) =>
        cards.map((card) => ({
          name: card.querySelector(".campusWebsite")!.firstChild!.textContent!,
          website: card.querySelector(".campusWebsite")!.getAttribute("href")!,
          enquiry: card.querySelector(".campusEnquiry")!.getAttribute("href")!,
        })),
      );
      for (const { name, website, enquiry } of links) {
        expect(website).toMatch(/^https:\/\//);
        expect(whatsappMessage(enquiry)).toContain(
          `applying to ${name.trim()} in ${country}`,
        );
      }
      const overlaps = await atlas.evaluate((el) => {
        const labels = Array.from(el.querySelectorAll(".cityLabel")).map(
          (node) => node.getBoundingClientRect(),
        );
        const dots = Array.from(el.querySelectorAll(".cityDot")).map((node) =>
          node.getBoundingClientRect(),
        );
        return labels.some((a, i) =>
          [...labels.slice(i + 1), ...dots].some(
            (b) =>
              a.left < b.right &&
              b.left < a.right &&
              a.top < b.bottom &&
              b.top < a.bottom,
          ),
        );
      });
      expect(overlaps, country).toBe(false);
      await page.getByRole("button", { name: "Back to " + region }).click();
      await expect(atlas.locator(".countryEnquiry")).toHaveCount(0);
    }
    await page.locator(".regionTabs").getByText("Europe").click();
    await page.locator(".countryList").getByText("Ireland").click();
    await expect(page.locator(".atlas").getByRole("link", { name: "Explore Ireland" })).toHaveCount(0);
    const general = page.locator(".countryEnquiry a");
    expect(whatsappMessage((await general.getAttribute("href"))!)).toContain(
      "studying in Ireland",
    );
    await expect(page.locator(".campusCard")).toHaveCount(0);
    await page.locator(".countryList").getByText("Ireland").click();
    await expect(general).toHaveCount(0);
  });
}

test("Explore fills and drains on hover and keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".countryList").getByText("Australia").click();
  const link = page.getByRole("link", { name: "Explore Australia" });
  const wave = () => link.evaluate((element) => {
    const style = getComputedStyle(element, "::before");
    return {
      offset: new DOMMatrix(style.transform).m42,
      duration: style.transitionDuration,
      fill: style.backgroundColor,
    };
  });
  await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  const rest = await wave();
  expect(rest.offset).toBeGreaterThan(0);
  expect(rest.duration).toBe("0.58s");
  expect(rest.fill).toBe("rgb(245, 130, 32)");
  await link.hover();
  await expect.poll(async () => (await wave()).offset).toBe(0);
  await expect(link).toHaveCSS("color", "rgb(8, 30, 66)");
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await wave()).offset).toBe(rest.offset);
  await page.locator(".backToRegion").press("Tab");
  await expect(link).toBeFocused();
  await expect.poll(async () => (await wave()).offset).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await wave()).duration).toBe("0s");
});
