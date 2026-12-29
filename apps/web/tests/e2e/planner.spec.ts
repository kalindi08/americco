import { test, expect, type Page } from "@playwright/test";
import { shift } from "../../features/home/flights";

async function choose(page: Page, id: string, value: string) {
  const input = page.locator("#" + id);
  await input.fill(value);
  await input.press("Enter");
}
for (const width of [390, 1440]) {
  test(`Flight and bus follow their routes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/#home");
    for (const [tab, icon] of [
      ["Flights", ".route-plane"],
      ["Bus", ".coach"],
    ] as const) {
      await page.getByRole("tab", { name: tab }).click();
      const vehicle = page.locator(icon);
      await expect(vehicle).toBeVisible();
      const position = () =>
        vehicle.evaluate((el) => el.getBoundingClientRect().x);
      const start = await position();
      await expect
        .poll(async () => Math.abs((await position()) - start))
        .toBeGreaterThan(4);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const icon of [".route-plane", ".coach"]) {
      await expect(page.locator(icon)).toHaveCSS("animation-name", "none");
      await expect(page.locator(icon)).toHaveCSS("offset-distance", "50%");
    }
  });

  test(
    "Planner keeps independent service details at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#home");
      const tab = async (name: string) =>
        page.getByRole("tab", { name, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await page.getByLabel("Non-stop only").check();
      await tab("Hotels");
      await page.getByRole("radio", { name: "Resorts" }).check();
      await choose(page, "stay-city", "Dubai");
      const start = await page.locator("#stay-in").inputValue();
      await page.locator("#stay-out").fill(shift(start, 5));
      await expect(page.locator("#stay-search .nights")).toHaveText("5 nights");
      await page.locator("#stay-guests").click();
      await dialog.getByRole("button", { name: "More adults" }).click();
      await page.keyboard.press("Escape");
      await tab("Holidays");
      await expect(
        page.getByRole("radio", { name: "Israel", exact: true }),
      ).toBeChecked();
      for (const category of [
        "India",
        "International",
        "Pilgrimage",
        "Israel",
      ]) {
        await page.getByRole("radio", { name: category, exact: true }).check();
        await expect(page.locator(".holiday-place strong")).toHaveText(
          category,
        );
      }
      await page.getByLabel("Duration").selectOption("5–7 days");
      await page.getByLabel("Holiday style").selectOption("Culture");
      await page.getByLabel("Travel month").selectOption({ index: 2 });
      await page
        .getByLabel("Travellers", { exact: true })
        .selectOption("3 adults");
      await tab("Bus");
      await choose(page, "bus-from", "Jaipur");
      await choose(page, "bus-to", "Udaipur");
      // Keyboard selection keeps focus inside the city field on touch screens.
      await page.locator("#bus-search .swap").click();
      await expect(page.locator("#bus-from")).toHaveValue("Udaipur");
      await page.locator("#bus-search .swap").click();
      await page.getByRole("radio", { name: "Round trip" }).check();
      await page.getByLabel("Bus type").selectOption("AC Sleeper");
      await page.locator("#bus-seats").click();
      await dialog.getByRole("button", { name: "More passengers" }).click();
      await page.keyboard.press("Escape");
      await page.locator("#bus-search .swap").click();
      await expect(page.locator("#bus-search .route-bridge>svg")).toHaveClass(
        "is-reversed",
      );
      await tab("Hotels");
      await expect(page.getByRole("radio", { name: "Resorts" })).toBeChecked();
      await page.locator("#review-stay").click();
      for (const text of ["Dubai", "5 nights", "3 adults", "Resorts"])
        await expect(dialog).toContainText(text);
      await page.keyboard.press("Escape");
      await tab("Bus");
      await page.locator("#review-bus").click();
      for (const text of [
        "Udaipur to Jaipur",
        "2 passengers",
        "AC Sleeper",
        "Return",
      ])
        await expect(dialog).toContainText(text);
      await page.keyboard.press("Escape");
      await tab("Flights");
      await expect(page.getByLabel("Non-stop only")).toBeChecked();
      await tab("Holidays");
      await expect(page.locator(".route-loading")).toHaveCount(0);
      await page.getByRole("button", { name: "View packages" }).click();
      await expect(page).toHaveURL(/\/packages\/israel\?/);
      const filters = new URL(page.url()).searchParams;
      expect(filters.get("style")).toBe("culture");
      expect(filters.get("length")).toBe("5-7");
      expect(filters.get("adults")).toBe("3");
      expect(filters.get("month")).toMatch(/^\d{4}-\d{2}$/);
      await expect(page.getByText(/Trip preferences ·/)).toContainText(
        "3 adults",
      );
    },
  );
  test(
    "Flight planner sends the chosen non-stop preference to sample search at " +
      width +
      "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/#home");
      await choose(page, "leg-0-from", "BOM");
      await choose(page, "leg-0-to", "DXB");
      await page.getByLabel("Non-stop only").check();
      await page.locator("#review-trip").click();
      await expect(page.getByRole("dialog")).toContainText("Non-stop only");
      await page.getByRole("link", { name: "Search sample flights" }).click();
      await expect(page).toHaveURL(/\/flights$/);
      await expect(page.locator("#origin")).toHaveValue("Mumbai");
      await expect(page.locator("#destination")).toHaveValue("Dubai");
      await expect(page.locator("#direct")).toBeChecked();
      const request = page.waitForRequest(
        (req) =>
          req.method() === "POST" && new URL(req.url()).pathname === "/flights",
      );
      await page.getByRole("button", { name: "Search sample flights" }).click();
      expect((await request).postData()).toContain('"direct_only":true');
      await expect(page.locator(".flight-feedback")).toBeVisible();
    },
  );
}
