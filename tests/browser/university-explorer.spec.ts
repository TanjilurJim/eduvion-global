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
  await expect(cards).toHaveCount(5);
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
  await expect(cards.first()).toHaveAttribute(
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
  await expect(page.locator(".campusCard")).toHaveCount(3);
  await page.locator(".regionTabs").getByText("North America").click();
  await expect(page.locator(".campusCard")).toHaveCount(0);
  await page.locator(".countryList").getByText("Canada").click();
  await expect(page.locator(".cityLabel")).toHaveCount(3);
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
      await expect(page.locator(".cityDot")).toHaveCount(3);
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
