import { test, expect } from "@playwright/test";

test("The interior menu closes on Escape and outside clicks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/help");
  const menu = page.locator(".page-menu summary");
  const nav = page.getByRole("navigation", { name: "Mobile" });
  await menu.click();
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("link", { name: "Travel guide" })).toHaveAttribute(
    "href",
    "/#guide",
  );
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await page.mouse.click(4, 620);
  await expect(nav).toBeHidden();
});

test("Help topics filter questions without leaving Help", async ({ page }) => {
  await page.goto("/help");
  const topics = page.getByRole("navigation", { name: "Browse by topic" });
  for (const topic of ["Booking", "Planning"]) {
    await topics.getByRole("link", { name: topic }).click();
    await expect(page.locator("#faqs")).toHaveText(topic);
    await expect(page.locator(".faq-list details").first()).toBeVisible();
  }
  await page.locator("input[name=q]").fill("dates");
  await page.locator("input[name=q]").press("Enter");
  await expect(page.locator(".faq-list")).toContainText("dates");
});

test("Sign-in can show and hide the password without submitting", async ({
  page,
}) => {
  await page.goto("/staff/login");
  const field = page.getByLabel("Password", { exact: true });
  await field.fill("example");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(field).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(field).toHaveAttribute("type", "password");
  await expect(field).toHaveValue("example");
});

test("Slow directory navigation keeps the current heading visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 920 });
  await page.goto("/holidays");
  await page.route(/\/destinations\?_rsc=/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.continue();
  });
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Destinations" })
    .click();
  const loading = page.locator(".route-loading");
  await expect(loading).toBeVisible();
  await expect(loading).toHaveCSS("height", "3px");
  await expect(
    page.getByRole("heading", { name: "Holiday packages", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Destinations", level: 1 }),
  ).toBeVisible();
  await expect(loading).toBeHidden();
});
