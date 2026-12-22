import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]),
  ).toEqual([]);
}
for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`UX-03 homepage at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    const requests: string[] = [];
    page.on("request", (r) => {
      if (r.url().startsWith("http")) requests.push(r.url());
    });
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    const response = await page.goto("/");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    expect(response?.headers()["content-security-policy"]).not.toContain(
      "unsafe-",
    );
    const flights = page.getByRole("tab", { name: "Flights" });
    await expect(flights).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#finder")).toBeHidden();
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator(".spotlight img");
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    const image = await hero.evaluate(async (img) => {
      if (!(img instanceof HTMLImageElement)) throw new Error("Expected image");
      await img.decode();
      return { src: img.currentSrc, width: img.naturalWidth };
    });
    expect(image.src).toContain("webp");
    expect(image.width).toBe(width < 640 ? 900 : width <= 1600 ? 1600 : 2200);
    await expect(page.locator(".trip-card img").first()).toHaveAttribute(
      "loading",
      "lazy",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(page.locator(".card-photo img").first()).toHaveCSS(
      "transition-duration",
      "0s",
    );
    for (const [role, name] of [
      ["combobox", "From"],
      ["combobox", "To"],
      ["button", "Swap departure and arrival cities"],
      ["button", "Review trip"],
      ["button", "Next destination"],
    ] as const) {
      const box = await page
        .getByRole(role, { name, exact: true })
        .boundingBox();
      expect(box?.height, name).toBeGreaterThanOrEqual(44);
    }
    if ([320, 768, 1440].includes(width)) await audit(page);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to trip search" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("radio", { name: "Round trip" })).toBeFocused();
    await flights.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Holidays" })).toBeFocused();
    await expect(page.getByRole("tab", { name: "Holidays" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#flight-search")).toBeHidden();
    const field = page.getByRole("combobox", { name: "Destination" });
    expect((await field.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    const action = page.getByRole("button", { name: "Search holidays" });
    expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    if (width === 390) await audit(page);
    await expect(skip).toHaveAttribute("href", "#finder");
    await page.getByRole("button", { name: "Next photograph" }).click();
    await expect(page.locator(".location")).toContainText("Zermatt");
    await page.getByRole("button", { name: "Previous photograph" }).click();
    await expect(page.locator(".location")).toContainText("Thailand");
    expect(
      requests.every(
        (url) => new URL(url).origin === new URL(page.url()).origin,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("UX-05 mobile navigation traps and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("button", { name: "Plan a trip" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await dialog.getByRole("button", { name: "Plan a trip" }).click();
  await expect(dialog.getByRole("button", { name: "Beach" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await dialog.getByRole("link", { name: "Travel guide" }).click();
  await expect(page.locator("#guide")).toBeFocused();
  await page.getByText("Can I book these trips?").click();
  await expect(page.getByText(/These are sample itineraries/)).toBeVisible();
});

function watchSubmissions(page: Page) {
  const submissions: string[] = [];
  page.on("request", (req) => {
    if (
      req.method() !== "GET" ||
      ["fetch", "xhr", "document"].includes(req.resourceType())
    )
      submissions.push(`${req.method()} ${req.url()}`);
  });
  return submissions;
}

test("UX-05 plans a flight locally, explains problems and reviews it without sending data", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const submissions = watchSubmissions(page);
  const from = page.getByLabel("From", { exact: true });
  const to = page.getByLabel("To", { exact: true });
  const review = page.getByRole("button", { name: "Review trip" });

  await to.selectOption("DEL");
  await page.locator("#leg-0-date").fill("2020-01-01");
  await review.click();
  await expect(to).toBeFocused();
  await expect(to).toHaveAccessibleDescription(
    "Choose a different arrival city for your flight.",
  );
  await expect(page.locator("#leg-0-date")).toHaveAccessibleDescription(
    "The departure date for your flight has already passed.",
  );
  await to.selectOption("DXB");
  await page.locator("#leg-0-date").fill("2099-03-02");
  await page.locator("#back").fill("2099-03-01");
  await review.click();
  await expect(page.locator("#back")).toBeFocused();
  await page.locator("#back").fill("2099-03-08");
  await expect(page.locator(".trip-problems li")).toHaveCount(0);

  await page
    .getByRole("button", { name: "Swap departure and arrival cities" })
    .click();
  await expect(from).toHaveValue("DXB");
  await expect(to).toHaveValue("DEL");
  await page
    .getByRole("button", { name: "Swap departure and arrival cities" })
    .click();

  const party = page.getByRole("button", { name: /Travellers & class/ });
  await party.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "More adults" }).click();
  await dialog.getByRole("button", { name: "More infants" }).click();
  await dialog.getByRole("button", { name: "More infants" }).click();
  await expect(
    dialog.getByRole("button", { name: "More infants" }),
  ).toBeDisabled();
  await expect(
    dialog.getByRole("button", { name: "Fewer adults" }),
  ).toBeDisabled();
  await dialog.getByRole("radio", { name: "Business" }).check();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(party).toBeFocused();
  await expect(party).toHaveAccessibleName(
    "Travellers & class 4 Travellers Business",
  );
  await expect(party).toHaveAccessibleDescription("2 adults, 2 infants");

  await page.getByRole("radio", { name: "One way" }).check();
  await expect(page.locator("#back")).toHaveCount(0);
  await page.getByRole("button", { name: "Add a return" }).click();
  await expect(page.locator("#back")).toBeFocused();

  await page.getByRole("radio", { name: "Multi-city" }).check();
  await page.getByRole("button", { name: "Add another flight" }).click();
  await expect(page.locator("#leg-2-from")).toBeFocused();
  await expect(page.locator(".trip-row")).toHaveCount(3);
  await page.getByRole("button", { name: "Remove flight 3" }).click();
  await expect(page.locator(".trip-row")).toHaveCount(2);
  await page.getByRole("radio", { name: "Round trip" }).check();

  await review.click();
  await expect(dialog).toContainText("nothing has been booked");
  await expect(dialog).toContainText("DEL to DXB · Monday 2 Mar 2099");
  await expect(dialog).toContainText("DXB to DEL · Sunday 8 Mar 2099");
  await expect(dialog).toContainText("2 adults, 2 infants · Business");
  await audit(page);
  await dialog.getByRole("button", { name: "Edit trip" }).click();
  await expect(from).toBeFocused();
  await review.click();
  await dialog
    .getByRole("button", { name: "See sample holidays in Dubai" })
    .click();
  await expect(page.locator("#holidays")).toBeFocused();
  await expect(page.getByRole("tab", { name: "Holidays" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue(
    "Dubai",
  );
  await expect(page.locator(".holiday-grid li")).toHaveCount(1);
  await page.getByRole("tab", { name: "Flights" }).click();
  await expect(to).toHaveValue("DXB");
  expect(new URL(page.url()).search).toBe("");
  expect(submissions).toEqual([]);
  expect(errors).toEqual([]);
});

test("UX-05 filters combine and recover from no matches without sending data", async ({
  page,
}) => {
  await page.goto("/");
  const submissions = watchSubmissions(page);
  const from = page.getByLabel("From", { exact: true });
  await from.selectOption("CCU");
  await page.getByRole("tab", { name: "Holidays" }).click();
  await page.getByLabel("Destination", { exact: true }).selectOption("Bali");
  await page.getByLabel("Travel style").selectOption("City");
  await page.getByRole("tab", { name: "Flights" }).click();
  await expect(from).toHaveValue("CCU");
  await page.getByRole("tab", { name: "Holidays" }).click();
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue(
    "Bali",
  );
  await expect(page.getByLabel("Travel style")).toHaveValue("City");
  const submit = page.getByRole("button", { name: "Search holidays" });
  await submit.click();
  await expect(
    page.getByText("No sample holidays match these filters."),
  ).toBeVisible();
  await expect(page.locator("#holidays")).toBeFocused();
  await page.getByRole("button", { name: "Show all holidays" }).click();
  await expect(page.locator(".holiday-grid li")).toHaveCount(6);
  await page.getByLabel("Duration").selectOption("8+ days");
  await submit.click();
  await expect(page.locator(".holiday-grid li")).toHaveCount(1);
  await expect(page.locator(".holiday-grid")).toContainText("Swiss valleys");
  await page.getByRole("tab", { name: "Flights" }).click();
  await page.getByRole("button", { name: "Edit search" }).click();
  await expect(page.getByLabel("Destination", { exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".holiday-grid li")).toHaveCount(3);
  expect(new URL(page.url()).search).toBe("");
  expect(submissions).toEqual([]);
});

test("UX-04 review a sample, save it temporarily, and reopen from the shortlist", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const deck = page.locator(".deck");
  await expect(deck.locator(".deck-card")).toHaveCount(5);
  await expect(deck.getByRole("button")).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "Explore Bali" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next destination" }).click();
  await expect(
    page.getByRole("button", { name: "Explore Dubai" }),
  ).toBeVisible();
  await expect(page.locator(".deck-wrap [aria-live]")).toHaveText(
    "2 of 6: Dubai, United Arab Emirates",
  );
  await page.getByRole("button", { name: "Show Cappadocia" }).click();
  await expect(
    page.getByRole("button", { name: "Show Cappadocia" }),
  ).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Next destination" }).click();
  await expect(
    page.getByRole("button", { name: "Explore Bali" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "View all destinations" }).click();
  await expect(deck).toHaveCount(0);
  await expect(page.locator(".destination-grid li")).toHaveCount(6);
  const bali = page.getByRole("button", { name: "Explore Bali" });
  await bali.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Sample itinerary");
  await audit(page);
  await dialog.getByRole("button", { name: "Save this holiday" }).click();
  await page.keyboard.press("Escape");
  await expect(bali).toBeFocused();
  await page.getByRole("button", { name: "Saved 1 holiday" }).click();
  await dialog.getByRole("button", { name: /Temples/ }).click();
  await expect(
    dialog.getByRole("button", { name: "Saved to shortlist" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Saved 1 holiday" }),
  ).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: "Saved 0 holidays" }).click();
  await expect(dialog).toContainText("Select the heart");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Plan a trip" }).click();
  await dialog.getByRole("button", { name: "Beach" }).click();
  await expect(page.locator(".holiday-grid")).toContainText("Krabi");
  expect(errors).toEqual([]);
});
