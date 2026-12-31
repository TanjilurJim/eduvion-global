import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const role = {
  id: "r",
  name: "Editor",
  slug: "editor",
  isSuperAdmin: false,
  isSystem: false,
  permissions: [],
  description: "Website editors",
};
const user = {
  id: "1",
  name: "Alex Morgan",
  email: "alex@example.test",
  roles: [role],
  isActive: true,
  isSuperAdmin: true,
  permissions: [] as string[],
  lastLoginAt: "2026-12-20T08:00:00Z",
};
const permission = {
  id: "p",
  key: "pages.read",
  module: "pages",
  description: "View pages",
  isSystem: true,
};

// Intercept every API request so browser checks cannot change a real account.
async function fixture(page: Page, actor = user, signedIn = true) {
  const writes: string[] = [];
  await page.route("**/api/**", (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path === "/api/auth/refresh" && !signedIn)
      return route.fulfill({ status: 401, json: {} });
    if (path.startsWith("/api/auth/"))
      return route.fulfill({ json: { accessToken: "fixture", user: actor } });
    if (req.method() !== "GET") writes.push(req.method() + " " + path);
    const data = path.endsWith("/users")
      ? [
          {
            ...user,
            roles: [{ ...role, isSuperAdmin: true, name: "Super Admin" }],
          },
          {
            ...user,
            id: "2",
            name: "Jordan Lee",
            addedByName: "Sam Rivera",
            email: "lee@example.test",
            isActive: false,
          },
        ]
      : path.endsWith("/roles")
        ? [role]
        : [permission];
    return route.fulfill({ json: { data } });
  });
  return writes;
}

// Cover search, keyboard dismissal and destructive confirmation using two independent accounts.
test("Admin directories and editing", async ({ page }) => {
  const writes = await fixture(page);
  await page.goto("/admin");
  await expect(page.getByText("Recent sign-ins")).toBeVisible();
  await page.getByText("All users").click();
  const search = page.getByRole("searchbox");
  await search.fill("active");
  const table = page.getByRole("table", { name: "Users" });
  await expect(table.getByText("Jordan Lee")).toHaveCount(0);
  await expect(table.getByText("Alex Morgan")).toHaveCount(1);
  await search.fill("sam rivera");
  await expect(table.getByText("Jordan Lee")).toBeVisible();
  await expect(table.getByText("Sam Rivera")).toBeVisible();
  await expect(table.getByRole("button", { name: /Mimic/ })).toHaveCount(0);
  await search.fill("lee@");
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Jordan Lee");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Edit", exact: true }),
  ).toBeFocused();
  await page.getByLabel("Delete lee@example.test").click();
  await page.getByRole("button", { name: "Cancel" }).click();
  expect(writes).toEqual([]);
  await page.getByLabel("Revoke sessions lee@example.test").click();
  await page
    .getByRole("alertdialog")
    .getByText("Revoke sessions", { exact: true })
    .click();
  await expect(
    page
      .locator('[data-sonner-toast][data-type="success"]')
      .filter({ hasText: "revoked" }),
  ).toBeVisible();
  expect(writes).toEqual(["POST /api/admin/users/2/revoke-sessions"]);
  // A successful write produces a single temporary notification above the directory.
  const notice = page.locator("[data-sonner-toaster]");
  await expect(notice).toHaveAttribute("data-x-position", "right");
  await expect(notice).toHaveAttribute("data-y-position", "top");
  await expect(notice.locator("[data-sonner-toast]")).toHaveCount(1);
  await expect(notice.locator("[data-sonner-toast]")).toHaveCount(0, {
    timeout: 6500,
  });
  await page.getByText("Add user").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page }).include(".eg-sheet").analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
});

// Check that mobile staff can reach every directory and assign permissions without horizontal scrolling.
test("Admin mobile navigation and role selection", async ({ page }) => {
  await fixture(page);
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/admin/roles");
  await expect(page.getByText("Website editors")).toBeVisible();
  await page.getByText("Add role").click();
  await page.getByText("Select all").click();
  await expect(page.getByRole("checkbox")).toBeChecked();
  await page.getByText("Cancel").click();
  await page.getByLabel("Open navigation").click();
  await page.getByRole("link", { name: "Permissions" }).click();
  await expect(page.getByText("pages.read")).toBeVisible();
  await expect(page.getByLabel("Delete pages.read")).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.getByText("Add permission").click();
  await page.getByLabel("Permission key").fill("pages.edit");
  await page.getByLabel("Module", { exact: true }).fill("pages");
  await page.getByRole("button", { name: "Create permission" }).click();
  await expect(
    page.getByText("Permission created successfully."),
  ).toBeVisible();
});

// Verify restricted users cannot mount the directory by navigating directly.
test("Admin read restrictions", async ({ page }) => {
  await fixture(page, {
    ...user,
    isSuperAdmin: false,
    permissions: ["admin.access"],
  });
  await page.goto("/admin/users");
  await expect(
    page.getByRole("heading", { name: "Access denied" }),
  ).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
});

// Confirm the password control and login redirect use the existing auth provider.
test("Admin login", async ({ page }) => {
  await fixture(page, user, false);
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill("sample-only");
  await page.getByLabel("Show password").click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Recent sign-ins")).toBeVisible();
});

// Match the API guard when a delegated manager opens a Super Admin row.
test("Protected accounts cannot be edited by a delegated manager", async ({
  page,
}) => {
  await fixture(page, {
    ...user,
    id: "manager",
    isSuperAdmin: false,
    permissions: ["admin.access", "users.read", "users.update", "users.delete"],
  });
  await page.goto("/admin/users");
  const account = page
    .getByRole("row")
    .filter({ hasText: "alex@example.test" });
  await expect(account).toBeVisible();
  await expect(account.getByRole("button", { name: "Edit" })).toHaveCount(0);
  await expect(account.getByRole("button", { name: /Delete/ })).toHaveCount(0);
  await expect(
    page
      .getByRole("row")
      .filter({ hasText: "lee@example.test" })
      .getByRole("button", { name: "Edit" }),
  ).toBeVisible();
});

// Ensure theme changes reach portalled sheets and the navigation group remains keyboard operable.
test("Admin header, accordion, dark theme and sign out", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await fixture(page);
  await page.goto("/admin/users");
  const moduleButton = page.getByRole("button", { name: "Access control" });
  await moduleButton.click();
  await expect(page.getByRole("link", { name: "Roles" })).toHaveCount(0);
  await expect(moduleButton).toHaveAttribute("aria-expanded", "false");
  await moduleButton.press("Enter");
  await expect(page.getByRole("link", { name: "Roles" })).toBeVisible();
  await page.getByLabel("Switch to dark mode").click();
  await page.reload();
  await expect(page.getByLabel("Switch to light mode")).toBeVisible();
  await page.getByText("Add user").click();
  await expect(page.getByRole("dialog")).toHaveCSS("color-scheme", "dark");
  expect(
    (
      await new AxeBuilder({ page }).include(".eg-sheet").analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  const menu = page.getByRole("banner").getByLabel(/Account menu/);
  await menu.click();
  await expect(page.getByText("Sign out")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await page.getByLabel("Switch to light mode").click();
  await menu.click();
  await page.getByText("Sign out").click();
  await expect(
    page.getByRole("heading", { name: "Admin sign in" }),
  ).toBeVisible();
});

// An ordinary user may edit personal details but cannot navigate to access management.
test("Mobile profile and verified password change without manager permissions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await fixture(page, {
    ...user,
    isSuperAdmin: false,
    permissions: ["admin.access"],
  });
  const writes: unknown[] = [];
  await page.route("**/api/auth/me", (route) => {
    writes.push(route.request().postDataJSON());
    return route.fulfill({
      json: { profile: { name: "New Name", email: user.email } },
    });
  });
  await page.goto("/admin");
  await page.getByLabel(/Account menu/).click();
  await page.getByText("Edit profile").click();
  await page.getByLabel("Full name").fill("New Name");
  await page.getByLabel("Current password").fill("current-example");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: "Account menu for New Name" }).click();
  await page.getByText("Change password").click();
  await page.getByLabel("Current password").fill("current-example");
  await page.locator("input[name=newPassword]").fill("updated-example");
  await page.getByLabel("Confirm new password").fill("different-example");
  const change = page
    .getByRole("dialog")
    .getByRole("button", { name: "Change password" });
  await change.click();
  await expect(page.getByRole("alert")).toHaveText("Passwords do not match.");
  expect(writes).toHaveLength(1);
  await page.getByLabel("Confirm new password").fill("updated-example");
  await change.click();
  await expect(page.getByText(/Password changed/)).toBeVisible();
  expect(writes).toEqual([
    { name: "New Name", email: user.email, currentPassword: "current-example" },
    {
      currentPassword: "current-example",
      newPassword: "updated-example",
      confirmPassword: "updated-example",
    },
  ]);
});

// Check that a restricted target still has a way back and cannot edit their credentials via Mimic.
test("Super Admin can mimic and return from a restricted account", async ({
  page,
}) => {
  await fixture(page);
  const target = {
    ...user,
    id: "3",
    name: "Jo Smith",
    email: "jo@example.test",
    isSuperAdmin: false,
  };
  await page.route("**/api/admin/users", (route) =>
    route.fulfill({ json: { data: [user, target] } }),
  );
  await page.route("**/api/auth/mimic", (route) => {
    const start = route.request().method() === "POST";
    if (start) expect(route.request().postDataJSON()).toEqual({ userId: "3" });
    else expect(route.request().method()).toBe("DELETE");
    return route.fulfill({
      json: {
        accessToken: "changed",
        user: start
          ? { ...target, mimickedBy: { id: user.id, name: user.name } }
          : user,
      },
    });
  });
  await page.goto("/admin/users");
  await expect(page.getByRole("button", { name: /Mimic/ })).toHaveCount(1);
  await page.getByLabel("Mimic jo@example.test").click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Mimic" })
    .click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(
    page.getByRole("heading", { name: "Access denied" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Account menu for Jo Smith" }).click();
  await expect(
    page.getByRole("button", { name: "Change password" }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Stop mimicking" }).click();
  await expect(page).toHaveURL(/\/admin\/users$/);
  await expect(
    page.getByRole("button", { name: "Account menu for Alex Morgan" }),
  ).toBeVisible();
});

// Keep failed writes distinct from successful ones and leave the draft available for correction.
test("Admin notifications stay silent on reads and show failed writes", async ({ page }) => {
  await fixture(page);
  await page.route("**/api/admin/users", (route) => {
    if (route.request().method() === "GET") return route.fallback();
    return route.fulfill({ status: 409, json: { error: "Email already exists." } });
  });
  await page.goto("/admin/users");
  await expect(page.getByText("Jordan Lee")).toBeVisible();
  const toast = page.locator("[data-sonner-toast]");
  await expect(toast).toHaveCount(0);
  await page.getByText("Add user").click();
  await page.getByLabel("Full name").fill("Another User");
  await page.getByLabel("Email address").fill(user.email);
  await page.locator("input[type=password]").fill("example-password");
  await page.getByRole("button", { name: "Create user" }).click();
  await expect(toast).toHaveAttribute("data-type", "error");
  await expect(toast).toContainText("Email already exists.");
  await expect(page.getByLabel("Full name")).toHaveValue("Another User");
});

// Re-entering the directory must not restore a cached editor from the last page visit.
test("Website Sections opens the directory after editing a custom FAQ", async ({ page }) => {
  await fixture(page);
  await page.route("**/api/admin/cms/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const data = path.endsWith("/pages") ? [
      {id:"p", slug:"sample", title:"Sample", url:"/sample", isVisible:false},
      {id:"empty", slug:"empty", title:"Empty page", url:"/empty", isVisible:true},
    ] : path.endsWith("/sections") ? [{
      id:"sample-faq", pageKey:"sample", sectionKey:"faq", title:"Sample FAQ",
      description:"Questions", content:{heading:"Original FAQ", items:[{question:"When?",answer:"Today"}]}, sortOrder:0, isVisible:true,
    }] : [];
    return route.fulfill({ json:{data} });
  });
  await page.goto("/admin/site-settings/sections");
  await page.getByRole("button", { name:"Edit Sample FAQ" }).click();
  await expect(page).toHaveURL(/edit=sample-faq/);
  await expect(page.getByRole("heading",{name:"Edit Sample FAQ"})).toBeVisible();
  // A hidden page can display live edits in the private frame without saving.
  await page.getByRole("button",{name:"Preview full page"}).click();
  const preview = page.frameLocator('iframe[title="Sample layout preview"]');
  await expect(preview.getByRole("heading",{name:"Original FAQ"})).toBeVisible();
  await page.getByLabel("Section heading").fill("Unsaved FAQ");
  await expect(preview.getByRole("heading",{name:"Unsaved FAQ"})).toBeVisible();
  await page.getByLabel("Section heading").fill("Original FAQ");
  await page.getByRole("banner").getByRole("link",{name:"Site Settings"}).click();
  await page.getByRole("link",{name:/Open Website Sections/}).click();
  await expect(page.getByRole("heading",{name:"Website Sections"})).toBeVisible();
  await page.getByRole("button",{name:"Empty page",exact:true}).click();
  await expect(page.getByRole("button",{name:"Add text"})).toBeVisible();
});

// A multi-row drag sends a single ordered snapshot. Copies must not publish automatically.
test("Custom layout moves across rows and duplicates text privately", async ({page}) => {
  await fixture(page);
  const rows = ["One","Two","Three"].map((title, sortOrder) => ({
    id: title, pageKey:"sample", sectionKey:"text-" + title, title, sortOrder,
    description:"", isVisible:true, content:{heading:title,body:"Body"}
  }));
  await page.route("**/api/admin/cms/**", route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() === "PATCH") {
      const {index, direction} = request.postDataJSON();
      rows.splice(index + direction, 0, rows.splice(index,1)[0]);
      rows.forEach((row,i) => {row.sortOrder = i;});
      return route.fulfill({json:{ok:true}});
    }
    if (request.method() === "POST") {
      return route.fulfill({json:{data:{...request.postDataJSON(),id:"copy"}}});
    }
    const data = path.endsWith("/pages") ? [
      {id:"p", slug:"sample", title:"Sample", url:"/sample", isVisible:true}
    ] : path.endsWith("/sections") ? rows : [];
    return route.fulfill({json:{data}});
  });
  await page.goto("/admin/site-settings/sections?page=sample");
  const grips = page.getByTitle("Drag to reorder");
  await grips.first().dragTo(grips.nth(2));
  await expect(page.locator("tbody tr strong")).toHaveText(["Two","Three","One"]);
  await page.getByRole("button",{name:"Duplicate One"}).click();
  await expect(page.getByRole("heading",{name:"Edit Copy of One"})).toBeVisible();
  await expect(page.getByRole("checkbox",{name:"Visible on website"})).not.toBeChecked();
  await expect(page.getByLabel("Heading",{exact:true})).toHaveValue("One");
});
