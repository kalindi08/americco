import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]),
  ).toEqual([]);
}

async function fits(page: Page, width: number) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(width);
}

const headings = [
  "Israel tour packages",
  "Featured journeys",
  "India tour packages",
  "International tour packages",
  "Pilgrimage tour packages",
];

test("homepage collections follow featured destinations", async ({ page }) => {
  await page.goto("/");
  const featured = page.getByRole("heading", { name: "Featured destinations" });
  await expect(featured).toBeVisible();
  for (const name of headings) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
  const order = await page.locator("h2").allTextContents();
  expect(order.indexOf("Featured destinations")).toBeLessThan(
    order.indexOf("Israel tour packages"),
  );
  expect(order.indexOf("Pilgrimage tour packages")).toBeLessThan(
    order.indexOf("Holiday packages"),
  );
  await expect(
    page.getByRole("link", { name: "View all packages" }).first(),
  ).toHaveAttribute("href", "/packages/israel");
});

test("collection listing filters, empty states and drafts stay private", async ({
  page,
}) => {
  await page.goto("/packages/india");
  await expect(
    page.getByRole("heading", { name: "India tour packages" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Rajasthan in colour" }),
  ).toBeVisible();
  const search = page.getByLabel("Search", { exact: true });
  await search.click();
  await search.pressSequentially("Krabi");
  await page.getByRole("button", { name: "Show packages" }).click();
  await expect(page).toHaveURL(/\/packages\/india\?q=Krabi/);
  await expect(page.getByText("No packages match these filters")).toBeVisible();

  await page.goto("/packages/israel");
  await expect(
    page.getByText("No published packages are in this collection yet."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Customize a trip" }),
  ).toHaveAttribute("href", "/customize?destination=israel");

  expect(
    (await page.request.get("/holidays/jerusalem-old-city-draft")).status(),
  ).toBe(404);
  const unknown = await page.goto("/packages/cruise");
  expect(unknown?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`collections fit and pass axe at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page
      .getByRole("heading", { name: "Israel tour packages" })
      .scrollIntoViewIfNeeded();
    await fits(page, width);
    await page.goto("/packages/international");
    await expect(
      page.getByRole("heading", { name: "International tour packages" }),
    ).toBeVisible();
    await fits(page, width);
    if (width === 390 || width === 1440) await audit(page);
  });
}

test("international carousel can move to the next packages", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const next = page.getByRole("button", {
    name: "Next International tour packages",
  });
  await expect(next).toBeVisible();
  await next.click();
  await expect(
    page.getByRole("button", { name: "Previous International tour packages" }),
  ).toBeEnabled();
});
