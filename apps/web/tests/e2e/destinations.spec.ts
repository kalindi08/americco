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

const pages = [
  ["/destinations/region/asia", "Asia"],
  ["/destinations/thailand", "Thailand"],
  ["/destinations/thailand/krabi", "Krabi"],
  ["/destinations/cambodia/siem-reap/angkor-wat", "Angkor Wat"],
  ["/our-offices", "Our offices"],
] as const;

for (const width of [320, 390, 768, 1440]) {
  test(`GEO-01 destination pages fit and pass axe at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    const hosts = new Set<string>();
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (req) => {
      if (req.url().startsWith("http")) hosts.add(new URL(req.url()).host);
    });
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    for (const [path, title] of pages) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      expect(response?.headers()["cache-control"]).toContain("no-store");
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
      await fits(page, width);
      await audit(page);
    }
    expect(errors).toEqual([]);
    expect([...hosts]).toEqual([new URL(page.url()).host]);
  });
}

test("GEO-01 directory filters live in the URL and can be cleared", async ({
  page,
}) => {
  await page.goto("/destinations");
  await expect(
    page.getByRole("heading", { name: "192 destinations" }),
  ).toBeVisible();
  const region = page.getByLabel("Region", { exact: true });
  const tile = page.getByRole("button", { name: "Asia", exact: true });
  await tile.click();
  await expect(tile).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Continent")).toHaveValue("asia");
  await tile.click();
  await expect(page.getByLabel("Continent")).toHaveValue("");
  await page.getByLabel("Continent").selectOption("europe");
  await expect(region).toHaveCount(0);
  await page.getByLabel("Continent").selectOption("asia");
  await expect(region.locator("option")).toHaveText([
    "Any region",
    "South Asia",
    "Southeast Asia",
    "East Asia",
    "Middle East",
  ]);
  await region.selectOption("southeast-asia");
  await page.getByLabel("Interest").selectOption("beach");
  await page.getByRole("button", { name: "Show destinations" }).click();
  await expect(page).toHaveURL(
    /\/destinations\?continent=asia&region=southeast-asia&interest=beach$/,
  );
  await expect(page.locator(".place-name").first()).toBeVisible();
  for (const name of await page.locator(".place-interests").allTextContents())
    expect(name).toContain("Beach holidays");

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/destinations$/);
  await page.getByLabel("Search", { exact: true }).fill("krabi");
  await page.getByLabel("Search", { exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/destinations\?q=krabi$/);
  await expect(page.locator(".place-name")).toHaveText(["Thailand"]);

  await page.goto("/destinations?q=atlantis");
  await expect(
    page.getByText("No destinations match these filters"),
  ).toBeVisible();
});

test("GEO-01 ignores unknown or unsafe directory values", async ({ page }) => {
  const response = await page.goto(
    "/destinations?q=%3Cscript%3E&continent=..%2Fadmin&interest=nowhere&page=99&redirect=https%3A%2F%2Fexample.com",
  );
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "192 destinations" }),
  ).toBeVisible();
  await expect(page.getByLabel("Search", { exact: true })).toHaveValue("");
  await expect(page.locator('a[href^="https://example.com"]')).toHaveCount(0);
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/\/destinations\?page=2$/);
  await expect(page.getByRole("link", { name: "Previous page" })).toBeVisible();
});

test("GEO-01 earlier sample paths redirect permanently", async ({
  page,
  request,
}) => {
  for (const [from, to] of [
    ["/destinations/bali", "/destinations/indonesia/bali"],
    ["/destinations/Dubai", "/destinations/united-arab-emirates/dubai"],
    ["/destinations/rajasthan", "/destinations/india/rajasthan"],
    ["/destinations/cappadocia", "/destinations/turkiye/cappadocia"],
  ] as const) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers().location).toBe(to);
  }
  await page.goto("/destinations/bali");
  await expect(page).toHaveURL(/\/destinations\/indonesia\/bali$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Bali" }),
  ).toBeVisible();
});

test("GEO-01 a country page drafts, sources and pre-fills flights", async ({
  page,
}) => {
  await page.goto("/destinations/thailand");
  await expect(page.getByText("Draft for review.")).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/destinations\/thailand$/,
  );
  const data = JSON.parse(
    (await page
      .locator('script[type="application/ld+json"]')
      .textContent()) as string,
  );
  expect(
    data["@graph"].map((item: { "@type": string }) => item["@type"]),
  ).toEqual(["TouristDestination", "BreadcrumbList"]);
  await expect(page.getByRole("heading", { name: "Sources" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "FastMyTrip in Thailand" }),
  ).toHaveCount(0);
  await page.locator(".place-name", { hasText: "Krabi" }).click();
  await expect(page).toHaveURL(/\/destinations\/thailand\/krabi$/);
  await page.goBack();

  await page
    .getByRole("link", { name: "Search flights to Bangkok (DMK)" })
    .click();
  await expect(page).toHaveURL(/\/flights\?to=DMK$/);
  await expect(
    page.getByRole("combobox", { name: "To", exact: true }),
  ).toHaveValue("Bangkok");
  for (const path of [
    "/flights?to=dmk",
    "/flights?to=ZZZ",
    "/flights?to=%3Cx%3E",
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("combobox", { name: "To", exact: true }),
    ).toHaveValue("Ho Chi Minh City");
  }
});

test("GEO-01 gallery opens a keyboard lightbox", async ({ page }) => {
  await page.goto("/destinations/thailand");
  const first = page.getByRole("button", { name: /^Open photo 1 of / });
  await first.click();
  const dialog = page.getByRole("dialog", { name: "Thailand photos" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/^1 of \d+$/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText(/^2 of \d+$/)).toBeVisible();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test("GEO-01 offices are FastMyTrip branches, kept apart from destinations", async ({
  page,
}) => {
  await page.goto("/our-offices");
  await expect(page.getByRole("link", { name: /Explore office/ })).toHaveCount(
    5,
  );
  await expect(page.getByText(/not office locations/)).toBeVisible();
  await expect(page.locator('a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(
    0,
  );
  await expect(
    page.getByText("Address and contact details to be confirmed"),
  ).toHaveCount(5);
  await page
    .getByRole("link", { name: /Explore office/ })
    .nth(2)
    .click();
  await expect(page).toHaveURL(/\/our-offices\/united-kingdom$/);

  await page.goto("/");
  const presence = page.getByRole("region", {
    name: "Global reach, local expertise",
  });
  await expect(presence).toContainText("FastMyTrip");
  await presence.getByRole("link", { name: "Explore offices" }).click();
  await expect(page).toHaveURL(/\/our-offices$/);
});

test("GEO-01 homepage curates destinations without fake numbers", async ({
  page,
}) => {
  await page.goto("/");
  const world = page.getByRole("region", { name: "Where to next" });
  await expect(
    world.getByRole("link", { name: /^Asia(?: Mount Fuji, Japan)?$/ }),
  ).toHaveAttribute("href", "/destinations/region/asia");
  await expect(
    world.getByRole("link", { name: "Beach holidays", exact: true }),
  ).toHaveAttribute("href", "/destinations?interest=beach");
  await expect(world.locator(".continent-card").first()).toBeVisible();
  await expect(world).not.toContainText(/₹|\$|rating|reviews|% off/i);
});

test("GEO-01 sitemap lists public destination pages", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("/destinations</loc>");
  expect(body).toContain("/our-offices</loc>");
  expect(body).toContain("/about</loc>");
  expect(body).toContain("/terms</loc>");
  expect(body).toContain("/destinations/thailand");
  expect(body).toContain("/destinations/ghana");
});
