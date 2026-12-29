import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`Phase 6 footer fits at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("/about");
    const footer = page.locator(".site-footer");
    await expect(footer).toBeVisible();
    await expect(footer).not.toContainText("Americco Holidays plans trips.");
    await expect(footer).not.toContainText(
      "FastMyTrip handles booking and payment.",
    );
    await expect(
      page.getByRole("heading", { name: "Your next journey starts here" }),
    ).toBeVisible();
    await expect(
      footer.getByRole("link", { name: "Explore all India packages" }),
    ).toBeVisible();
    if (width < 1024) {
      await footer
        .getByRole("button", { name: "International packages" })
        .click();
    }
    await expect(
      footer.getByRole("link", { name: "Israel", exact: true }),
    ).toBeVisible();
    await expect(
      footer.getByText("Americco Holidays global presence"),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (width === 390 || width === 1440) {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("Phase 6 footer links, newsletter and staff exclusion", async ({
  page,
}) => {
  await page.goto("/about");
  await page.getByRole("link", { name: "Plan your journey" }).click();
  await expect(page).toHaveURL(/\/customize$/);
  await page.goto("/about");
  await page
    .locator(".site-footer")
    .getByRole("link", { name: "Explore all India packages" })
    .click();
  await expect(page).toHaveURL(/\/packages\/india$/);
  await page.goto("/about");
  await page
    .locator(".footer-presence")
    .getByRole("link", { name: "India" })
    .click();
  await expect(page).toHaveURL(/\/our-offices\/india$/);
  await page.goto("/contact");
  await expect(
    page.getByRole("heading", { name: "Your next journey starts here" }),
  ).toHaveCount(0);
  await page.goto("/about");
  const email = page.getByLabel("Email address");
  await email.fill("not-an-email");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  const unique = `phase6.${Date.now()}@example.test`;
  await email.fill(unique);
  await page
    .getByRole("checkbox", {
      name: "I agree to receive holiday updates from Americco Holidays. I can unsubscribe at any time.",
    })
    .check();
  await page.waitForTimeout(3200);
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("Your subscription is saved.")).toBeVisible();
  await page.getByLabel("Email address").fill(unique);
  await page
    .getByRole("checkbox", {
      name: "I agree to receive holiday updates from Americco Holidays. I can unsubscribe at any time.",
    })
    .check();
  await page.waitForTimeout(3200);
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(
    page.getByText("This email is already subscribed."),
  ).toBeVisible();
  await page.goto("/staff/login");
  await expect(page.locator(".site-footer")).toHaveCount(0);
});

test("Phase 6 footer public links resolve", async ({ page, request }) => {
  await page.goto("/about");
  const hrefs = await page
    .locator(".site-footer a[href^='/']")
    .evaluateAll((links) => [
      ...new Set(links.map((link) => (link as HTMLAnchorElement).pathname)),
    ]);
  expect(hrefs.length).toBeGreaterThan(8);
  expect(hrefs).toContain("/experiences");
  expect(hrefs).toContain("/experiences/honeymoon");
  for (const href of hrefs) {
    const response = await request.get(href);
    expect(response.status(), href).toBeLessThan(400);
  }
});
