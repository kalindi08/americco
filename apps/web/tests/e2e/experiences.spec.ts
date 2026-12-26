import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Phase 5 homepage experience carousel opens a category page", async ({
  page,
}) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "Explore by experience" });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View all experiences" }),
  ).toHaveAttribute("href", "/experiences");
  await page.getByRole("link", { name: /Beach/ }).first().click();
  await expect(page).toHaveURL(/\/experiences\/beach$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Beach holidays" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Island days in Krabi" }),
  ).toBeVisible();
});

test("Phase 5 empty experiences stay honest and prefill customize", async ({
  page,
}) => {
  await page.goto("/experiences/family");
  await expect(
    page.getByText("No published packages match this experience yet."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Customize a family holidays trip" }),
  ).toHaveAttribute("href", "/customize?experience=family");
  await page.goto("/experiences/not-an-experience");
  expect(page.url()).toContain("/experiences/not-an-experience");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`Phase 5 experiences fit and pass axe at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("/experiences");
    await expect(
      page.getByRole("heading", { level: 1, name: "Explore by experience" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (width === 390 || width === 1440) {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}
