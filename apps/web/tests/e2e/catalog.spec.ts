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

function watch(page: Page) {
  const errors: string[] = [];
  const hosts = new Set<string>();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (req) => {
    if (req.url().startsWith("http")) hosts.add(new URL(req.url()).host);
  });
  return { errors, hosts };
}

const pages = [
  ["/holidays", "Holiday packages", /^Sample/],
  [
    "/holidays/temples-and-terraces-of-bali",
    "Temples & terraces of Bali",
    /^Sample/,
  ],
  ["/destinations", "Destinations", /^Drafts for review/],
  ["/destinations/indonesia/bali", "Bali", /^Draft for review/],
] as const;

for (const width of [320, 390, 768, 1440]) {
  test(`WEB-03/04 catalogue pages fit and pass axe at ${width}px`, async ({
    page,
  }) => {
    const seen = watch(page);
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    for (const [path, title, note] of pages) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      expect(response?.headers()["cache-control"]).toContain("no-store");
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
      await expect(page.getByText(note).first()).toBeVisible();
      await fits(page, width);
      await audit(page);
    }
    expect(seen.errors).toEqual([]);
    expect([...seen.hosts]).toEqual([new URL(page.url()).host]);
  });
}

test("WEB-03 filters live in the URL and can be cleared", async ({ page }) => {
  await page.goto("/holidays");
  await expect(
    page.getByRole("heading", { name: "6 sample holidays" }),
  ).toBeVisible();
  await page.getByLabel("Travel style").selectOption("culture");
  await page.getByRole("button", { name: "Show holidays" }).click();
  await expect(page).toHaveURL(/\/holidays\?style=culture$/);
  await expect(
    page.getByRole("heading", { name: "3 sample holidays" }),
  ).toBeVisible();
  const cards = page.locator("#results .trip-title");
  await expect(cards).toHaveText([
    "Temples & terraces of Bali",
    "Rajasthan in colour",
    "The valleys of Cappadocia",
  ]);

  await page.getByLabel("Destination").selectOption("united-arab-emirates");
  await page.getByRole("button", { name: "Show holidays" }).click();
  await expect(page).toHaveURL(/country=united-arab-emirates&style=culture$/);
  await expect(page.getByText("No holidays match these filters")).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/holidays$/);
  await expect(page.getByLabel("Travel style")).toHaveValue("");
  await expect(cards).toHaveCount(6);
});

test("WEB-03 ignores unknown or unsafe filter values", async ({ page }) => {
  const response = await page.goto(
    "/holidays?country=nowhere&style=%3Cscript%3E&length=99&page=-1&redirect=https%3A%2F%2Fexample.com",
  );
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "6 sample holidays" }),
  ).toBeVisible();
  await expect(page.getByLabel("Destination")).toHaveValue("");
  await expect(page.locator('a[href^="https://example.com"]')).toHaveCount(0);
  await page.goto("/holidays?length=8-plus");
  await expect(page.locator("#results .trip-title")).toHaveText([
    "Swiss valleys by rail",
  ]);
});

test("WEB-04 holiday detail shows the route without prices or booking", async ({
  page,
}) => {
  await page.goto("/holidays/temples-and-terraces-of-bali");
  await expect(page.locator(".route-day")).toHaveText([
    "Day 1",
    "Day 3",
    "Day 5",
  ]);
  await expect(
    page.getByText("Prices aren’t available in this preview"),
  ).toBeVisible();
  await expect(
    page.getByText("Booking and payment are disabled in this preview"),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /book|pay/i })).toHaveCount(0);
  await page.getByRole("link", { name: "More about Bali" }).click();
  await expect(page).toHaveURL(/\/destinations\/indonesia\/bali$/);
  await expect(
    page.getByRole("heading", { name: "Holidays in Bali" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Temples & terraces of Bali/ }).click();
  await expect(page).toHaveURL(/\/holidays\/temples-and-terraces-of-bali$/);
});

test("WEB-04 drafts, unknown slugs and unknown paths return 404", async ({
  page,
}) => {
  for (const path of [
    "/holidays/forts-of-rajasthan-draft",
    "/holidays/not-a-holiday",
    "/destinations/atlantis",
    "/destinations/thailand/atlantis",
    "/destinations/thailand/krabi/atlantis",
    "/destinations/region/atlantis",
    "/destinations/Not_A_Slug",
    `/destinations/${"a".repeat(65)}`,
    "/no-such-page",
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
  }
  await audit(page);
});

test("GEO-01 destination cards link to their detail pages", async ({
  page,
}) => {
  await page.goto("/destinations");
  await expect(
    page.getByRole("heading", { name: "192 destinations" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Switzerland/ }).click();
  await expect(page).toHaveURL(/\/destinations\/switzerland$/);
  await expect(page.locator("#details .trip-title")).toHaveText([
    "Swiss valleys by rail",
  ]);
});

test("catalogue menu works on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/destinations");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  await page.locator(".page-menu summary").click();
  const menu = page.getByRole("navigation", { name: "Mobile" });
  await expect(
    menu.getByRole("link", { name: "Destinations" }),
  ).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "Holiday packages" }).click();
  await expect(page).toHaveURL(/\/holidays$/);
});
