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
  const urls: URL[] = [];
  const posts: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (req) => {
    if (!req.url().startsWith("http")) return;
    urls.push(new URL(req.url()));
    if (req.method() !== "GET") posts.push(new URL(req.url()).pathname);
  });
  return { urls, posts, errors };
}

for (const width of [320, 375, 390, 768, 1024, 1440]) {
  test(`WEB-05 sample return journey at ${width}px`, async ({ page }) => {
    const seen = watch(page);
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    const response = await page.goto("/flights");
    const headers = response?.headers() ?? {};
    expect(headers["content-security-policy"]).not.toContain("unsafe-");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    expect(headers["cache-control"]).toContain("no-store");
    await expect(page.getByText(/No live fares or bookings/)).toBeVisible();
    await expect(page.getByRole("radio", { name: "Round trip" })).toBeChecked();
    await expect(
      page.getByText(/Multi-city|Nearby airports|Continue to FastMyTrip/i),
    ).toHaveCount(0);

    const origin = page.getByRole("combobox", { name: "From", exact: true });
    const destination = page.getByRole("combobox", { name: "To", exact: true });
    const submit = page.getByRole("button", { name: "Search sample flights" });
    await page.evaluate(() => document.fonts.ready);
    await fits(page, width);
    for (const control of [origin, destination, submit, page.locator(".swap")])
      expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    if ([320, 768, 1440].includes(width)) await audit(page);

    await origin.fill("ambedkar");
    await origin.press("ArrowDown");
    await expect(origin).toHaveAttribute(
      "aria-activedescendant",
      "origin-options-NAG",
    );
    await expect(page.getByRole("option", { name: /NAG/ })).toBeVisible();
    await fits(page, width);
    if (width === 390) await audit(page);
    await origin.press("Enter");
    await expect(origin).toHaveValue("Nagpur");
    await destination.fill("sgn");
    await page.getByRole("option", { name: /SGN/ }).click();
    await expect(destination).toHaveValue("Ho Chi Minh City");
    await expect(destination).toHaveAttribute("aria-expanded", "false");
    expect(seen.posts).toEqual([]);

    await submit.click();
    await expect(
      page.getByRole("heading", { name: "Sample itinerary" }),
    ).toBeVisible();
    await expect(page.locator(".flight-feedback")).toBeFocused();
    const journeys = page.locator(".example-journey");
    await expect(journeys).toHaveCount(2);
    await expect(journeys.first()).toContainText("NAG");
    await expect(journeys.first()).toContainText("08:00");
    await expect(journeys.last()).toContainText("SGN");
    await expect(page.getByText("Via DEL")).toHaveCount(2);
    await expect(page.getByText("8h 15m").first()).toBeVisible();
    await expect(page.getByText("Test total · not a fare")).toBeVisible();
    await expect(page.locator(".example-price strong")).toHaveText("₹10,000");
    await expect(
      page.getByText("Booking and payment are disabled"),
    ).toBeVisible();
    await expect(
      page.getByRole("status").filter({
        hasText: "FastMyTrip handoff is unavailable",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue to FastMyTrip" }),
    ).toBeDisabled();
    await expect(page.locator('a[href*="fastmytrip"]')).toHaveCount(0);
    await fits(page, width);
    if ([320, 390, 768, 1440].includes(width)) await audit(page);

    // One same-origin server action. Criteria never appear in a URL.
    expect(seen.posts).toEqual(["/flights"]);
    expect(new URL(page.url()).search).toBe("");
    const origins = new Set(seen.urls.map((url) => url.origin));
    expect([...origins]).toEqual([new URL(page.url()).origin]);
    expect(
      seen.urls.filter((url) =>
        /ambedkar|nagpur|passengers|sgn|departure/i.test(url.search),
      ),
    ).toEqual([]);
    expect(seen.errors).toEqual([]);
  });
}

test("WEB-05 validates, searches one way direct and recovers from no match", async ({
  page,
}) => {
  const seen = watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/flights");
  const origin = page.getByRole("combobox", { name: "From", exact: true });
  const destination = page.getByRole("combobox", { name: "To", exact: true });
  const submit = page.getByRole("button", { name: "Search sample flights" });

  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to flight search" }),
  ).toBeFocused();

  await origin.fill("zzz");
  await expect(page.getByText("No matching airports")).toBeVisible();
  await origin.press("Escape");
  await page.locator("#departure").fill("2020-01-01");
  await submit.click();
  await expect(origin).toBeFocused();
  await expect(origin).toHaveAccessibleDescription(
    "Choose a departure airport from the list.",
  );
  await expect(page.locator("#departure")).toHaveAccessibleDescription(
    /Choose a departure from/,
  );
  expect(seen.posts).toEqual([]);

  await origin.fill("DEL");
  await origin.press("Escape");
  await destination.fill("Singapore");
  await destination.press("Enter");
  await page
    .locator("#departure")
    .fill(new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10));
  await page.getByRole("radio", { name: "One way" }).check();
  await expect(page.locator("#return")).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Non-stop only" }).check();

  const party = page.getByRole("button", { name: /Travellers & class/ });
  await party.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "More infants" }).click();
  await expect(
    dialog.getByRole("button", { name: "More infants" }),
  ).toBeDisabled();
  await dialog.getByRole("radio", { name: "Business" }).check();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(party).toBeFocused();
  await expect(party).toHaveAccessibleName(
    "Travellers & class 2 Travellers Business",
  );

  await submit.click();
  await expect(page.locator(".example-journey")).toHaveCount(1);
  await expect(page.locator(".example-duration")).toContainText("Direct");
  await expect(page.locator(".flight-feedback")).toContainText(
    "1 adult, 1 infant · Business",
  );
  await expect(
    page.getByRole("button", { name: "Continue to FastMyTrip" }),
  ).toBeDisabled();
  expect(page.url()).not.toMatch(/fastmytrip/i);

  await page
    .getByRole("button", { name: "Swap departure and arrival airports" })
    .click();
  await expect(origin).toHaveValue("Singapore");
  await expect(page.locator(".example-journey")).toHaveCount(0);
  await destination.fill("Nagpur");
  await destination.press("Enter");
  await submit.click();
  await expect(page.getByRole("status")).toContainText(
    "No sample flights match",
  );
  await page.getByRole("button", { name: /Bombay|Mumbai.*Dubai/ }).click();
  await expect(origin).toHaveValue("Mumbai");
  await expect(destination).toHaveValue("Dubai");
  await expect(page.locator("#departure")).toBeFocused();
  expect(seen.posts).toEqual(["/flights", "/flights"]);
  expect(seen.errors).toEqual([]);
});

test("WEB-05 homepage links to discovery and keeps the local planner", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("radio", { name: "Multi-city" })).toBeVisible();
  await page.getByRole("link", { name: "Try flight search" }).click();
  await expect(page).toHaveURL(/\/flights$/);
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Trip planner" })
    .click();
  await expect(page.getByRole("button", { name: "Review trip" })).toBeVisible();
});

test("A changed destination keeps only its public prefill on refresh", async ({
  page,
}) => {
  await page.goto("/flights");
  await page.getByRole("button", { name: /Bombay|Mumbai.*Dubai/ }).click();
  await expect(page).toHaveURL(/\/flights\?to=DXB$/);
  await page.reload();
  await expect(
    page.getByRole("combobox", { name: "To", exact: true }),
  ).toHaveValue("Dubai");
  await expect(
    page.getByRole("combobox", { name: "From", exact: true }),
  ).toHaveValue("Nagpur");
});
