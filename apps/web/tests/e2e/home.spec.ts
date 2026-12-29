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
    const hero = page.locator(".spotlight img").first();
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect(page.locator(".ag-panel")).toHaveCount(18);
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
    await expect(page.getByRole("tab")).toHaveText([
      "Flights",
      "Hotels",
      "Holidays",
      "Bus",
    ]);
    await flights.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Hotels" })).toBeFocused();
    await expect(skip).toHaveAttribute("href", "#stay-search");
    await expect(
      page.getByRole("combobox", { name: "Where to", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Holidays" })).toBeFocused();
    await expect(page.getByRole("tab", { name: "Holidays" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#flight-search")).toBeHidden();
    const field = page.getByRole("combobox", { name: "Destination" });
    expect((await field.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    const action = page.getByRole("button", { name: "View packages" });
    expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    if (width === 390) await audit(page);
    await expect(skip).toHaveAttribute("href", "#finder");
    await page
      .getByRole("button", { name: "Next photograph", exact: true })
      .click();
    await expect(page.locator(".location")).toContainText("Zermatt");
    await page
      .getByRole("button", { name: "Next photograph", exact: true })
      .click();
    await expect(page.locator(".location")).toContainText("Cappadocia");
    await expect(page.locator(".ag-panel--active img")).toHaveAttribute(
      "alt",
      "Balloons over Cappadocia at sunrise",
    );
    await page
      .getByRole("button", { name: "Previous photograph", exact: true })
      .click();
    await expect(page.locator(".location")).toContainText("Zermatt");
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
  await expect(dialog.getByRole("link", { name: "Beach" })).toBeVisible();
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
  const from = page.getByRole("combobox", { name: "From", exact: true });
  const to = page.getByRole("combobox", { name: "To", exact: true });
  const review = page.getByRole("button", { name: "Review trip" });

  await to.fill("Delhi");
  await page.getByRole("option", { name: /^DEL / }).click();
  await page.locator("#leg-0-date").fill("2020-01-01");
  await review.click();
  await expect(to).toBeFocused();
  await expect(to).toHaveAccessibleDescription(
    "Choose a different arrival city for your flight.",
  );
  await expect(page.locator("#leg-0-date")).toHaveAccessibleDescription(
    "The departure date for your flight has already passed.",
  );
  await to.fill("UAE");
  await page.getByRole("option", { name: /^DXB / }).click();
  await page.locator("#leg-0-date").fill("2099-03-02");
  await page.locator("#back").fill("2099-03-01");
  await review.click();
  await expect(page.locator("#back")).toBeFocused();
  await page.locator("#back").fill("2099-03-08");
  await expect(page.locator(".trip-problems li")).toHaveCount(0);

  await page
    .getByRole("button", { name: "Swap departure and arrival cities" })
    .click();
  await expect(from).toHaveValue("Dubai");
  await expect(to).toHaveValue("New Delhi");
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
  await expect(page.locator("#flight-search .trip-row")).toHaveCount(3);
  await page.getByRole("button", { name: "Remove flight 3" }).click();
  await expect(page.locator("#flight-search .trip-row")).toHaveCount(2);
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
  await expect(page.locator(".holidays .tour-card")).toHaveCount(1);
  await page.getByRole("tab", { name: "Flights" }).click();
  await expect(to).toHaveValue("Dubai");
  expect(new URL(page.url()).search).toBe("");
  expect(submissions).toEqual([]);
  expect(errors).toEqual([]);
});

test("UX-05 filters combine and recover from no matches without sending data", async ({
  page,
}) => {
  await page.goto("/");
  const submissions = watchSubmissions(page);
  const from = page.getByRole("combobox", { name: "From", exact: true });
  await from.fill("West Bengal");
  await page.getByRole("option", { name: /^CCU / }).click();
  await page.getByRole("tab", { name: "Holidays" }).click();
  await page.getByRole("radio", { name: "International", exact: true }).check();
  await page.getByLabel("Destination", { exact: true }).selectOption("Bali");
  await page.getByLabel("Holiday style").selectOption("City");
  await page.getByRole("tab", { name: "Flights" }).click();
  await expect(from).toHaveValue("Kolkata");
  await page.getByRole("tab", { name: "Holidays" }).click();
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue(
    "Bali",
  );
  await expect(page.getByLabel("Holiday style")).toHaveValue("City");
  const submit = page.getByRole("button", { name: "Search holidays" });
  await submit.click();
  await expect(
    page.getByText("No sample holidays match these filters"),
  ).toBeVisible();
  await expect(page.locator("#holidays")).toBeFocused();
  await page.getByRole("button", { name: "Show all holidays" }).click();
  await expect(page.locator(".holidays .tour-card")).toHaveCount(6);
  await page.getByLabel("Duration").selectOption("8+ days");
  await submit.click();
  await expect(page.locator(".holidays .tour-card")).toHaveCount(1);
  await expect(page.locator(".holidays .package-carousel")).toContainText(
    "Swiss valleys",
  );
  await page.getByRole("tab", { name: "Flights" }).click();
  await page.getByRole("button", { name: "Edit search" }).click();
  await expect(page.getByLabel("Destination", { exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".holidays .tour-card")).toHaveCount(6);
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
  await expect(deck.locator(".card-swap-slot")).toHaveCount(18);
  await expect(deck.getByRole("button")).toHaveCount(2);
  await expect(deck.locator(".deck-action img").first()).toHaveJSProperty(
    "draggable",
    false,
  );
  await expect(
    page.getByRole("button", { name: "Explore Bali" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next destination" }).click();
  await expect(
    page.getByRole("button", { name: "Explore Dubai" }),
  ).toBeVisible();
  await expect(page.locator(".deck-wrap [aria-live]")).toHaveText(
    "2 of 18: Dubai, United Arab Emirates",
  );
  await page.getByRole("button", { name: "Show Cappadocia" }).click();
  await expect(
    page.getByRole("button", { name: "Show Cappadocia" }),
  ).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Next destination" }).click();
  await expect(deck.getByRole("button", { name: "Maldives" })).toBeVisible();
  await expect(deck.getByRole("button", { name: "Maldives" })).toHaveAttribute(
    "aria-haspopup",
    "dialog",
  );
  await expect(page.locator(".deck-wrap [aria-live]")).toHaveText(
    "7 of 18: Maldives, South Asia",
  );
  await expect(deck.getByRole("button", { name: "Maldives" })).toHaveJSProperty(
    "draggable",
    false,
  );
  await deck.getByRole("button", { name: "Maldives" }).click();
  const preview = page.getByRole("dialog", { name: "Maldives" });
  await expect(preview).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(preview).toContainText("South Asia");
  await preview.getByRole("link", { name: "View destination" }).click();
  await expect(page).toHaveURL(/\/destinations\/maldives$/);
  await page.goto("/");
  await page.getByRole("button", { name: "Show Malaysia" }).click();
  await page.getByRole("button", { name: "Next destination" }).click();
  await expect(
    page.getByRole("button", { name: "Explore Bali" }),
  ).toBeVisible();
  await expect(page.locator(".featured-countries")).toHaveCount(0);
  await page.getByRole("button", { name: "View all destinations" }).click();
  await expect(deck).toHaveCount(0);
  await expect(
    page.locator("#destination-list > .destination-grid li"),
  ).toHaveCount(6);
  await expect(page.locator(".featured-countries li")).toHaveCount(12);
  const countries = page.locator(".featured-countries");
  await expect(countries.getByRole("button", { name: "Thailand" })).toHaveCount(
    0,
  );
  const maldives = countries.getByRole("button", { name: "Maldives" });
  await maldives.press("Enter");
  await expect(
    preview.getByRole("link", { name: "View destination" }),
  ).toHaveAttribute("href", "/destinations/maldives");
  await page.keyboard.press("Escape");
  await expect(maldives).toBeFocused();
  const bali = page.getByRole("button", { name: "Explore Bali" });
  await bali.click();
  const baliPreview = page.getByRole("dialog", { name: "Bali" });
  await expect(
    baliPreview.getByRole("link", { name: "View destination" }),
  ).toHaveAttribute("href", "/destinations/indonesia/bali");
  await audit(page);
  await baliPreview.getByRole("button", { name: "Close" }).click();
  await expect(bali).toBeFocused();
  await page
    .locator("#destination-list")
    .getByRole("button", { name: "Save Bali" })
    .click();
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: "Saved 1 holiday" }).click();
  await dialog.getByRole("button", { name: /Temples/ }).click();
  await expect(dialog).toContainText("Sample itinerary");
  await audit(page);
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
  await page
    .locator("#home")
    .getByRole("button", { name: "Plan a trip" })
    .click();
  await dialog.getByRole("link", { name: "Beach" }).click();
  await expect(page).toHaveURL(/\/holidays\?style=beach$/);
  await expect(
    page.getByRole("link", { name: "Island days in Krabi" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("hovering the service dock does not switch the booking form", async ({
  browser,
}) => {
  const context = await browser.newContext({
    reducedMotion: "no-preference",
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  await page.goto("/");
  const flights = page.getByRole("tab", { name: "Flights" });
  const hotels = page.getByRole("tab", { name: "Hotels" });
  await hotels.hover();
  await expect(flights).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("combobox", { name: "From" })).toBeVisible();
  await expect
    .poll(async () =>
      hotels.evaluate((el) => {
        const value = getComputedStyle(el).transform;
        if (value === "none") return 1;
        return new DOMMatrix(value).a;
      }),
    )
    .toBeGreaterThan(1.04);
  await page.mouse.move(8, 8);
  await expect
    .poll(async () =>
      hotels.evaluate((el) => {
        const value = getComputedStyle(el).transform;
        if (value === "none") return 1;
        return new DOMMatrix(value).a;
      }),
    )
    .toBeLessThan(1.02);
  await hotels.click();
  await expect(hotels).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("combobox", { name: "Where to", exact: true }),
  ).toBeVisible();
  await context.close();
});

test("UX-04 pointer drag changes a country card without leaving the homepage", async ({
  browser,
}) => {
  const context = await browser.newContext({
    reducedMotion: "no-preference",
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const deck = page.locator(".deck");
  await page.getByRole("button", { name: "Show Maldives" }).click();
  await expect(page.locator(".deck-wrap [aria-live]")).toHaveText(
    "7 of 18: Maldives, South Asia",
  );
  const card = deck.locator(".card-swap-slot[data-front]");
  await card.hover();
  const box = await card.boundingBox();
  expect(box).toBeTruthy();
  const startX = box!.x + box!.width / 2;
  const startY = box!.y + box!.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 40, startY + 150, { steps: 12 });
  await page.mouse.up();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".deck-wrap [aria-live]")).toHaveText(
    "8 of 18: Vietnam, Southeast Asia",
  );
  expect(errors).toEqual([]);
  await context.close();
});

test("WEB-03 homepage links to the holiday and destination pages", async ({
  page,
}) => {
  await page.goto("/");
  const header = page.getByRole("navigation", { name: "Main" });
  await expect(
    header.getByRole("link", { name: "Holiday packages" }),
  ).toHaveAttribute("href", "/holidays");
  await header.getByRole("link", { name: "Destinations" }).click();
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Destinations" }),
  ).toBeVisible();

  await page.goto("/");
  await page
    .locator(".holidays .package-carousel .card-action")
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("link", { name: "About Thailand" }),
  ).toHaveAttribute("href", "/destinations/thailand");
  await dialog.getByRole("link", { name: "View full itinerary" }).click();
  await expect(page).toHaveURL(/\/holidays\/island-days-in-krabi$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Island days in Krabi" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Mobile" })
    .getByRole("link", { name: "Holiday packages" })
    .click();
  await expect(page).toHaveURL(/\/holidays$/);
});

test("From and To suggest airports only after typing a city, state or country", async ({
  page,
}) => {
  await page.goto("/");
  const submissions = watchSubmissions(page);
  const from = page.getByRole("combobox", { name: "From", exact: true });
  const to = page.getByRole("combobox", { name: "To", exact: true });
  await from.click();
  await expect(from).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("option")).toHaveCount(0);

  await from.fill("Kerala");
  await expect(from).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#leg-0-from-options li b")).toHaveText([
    "COK",
    "CCJ",
    "TRV",
  ]);
  await audit(page);
  await from.press("ArrowDown");
  await from.press("Enter");
  await expect(from).toHaveValue("Kochi");
  await expect(page.locator("#leg-0-from-detail")).toHaveText(
    "COK, Cochin International",
  );

  await to.fill("thailand");
  await expect(page.locator("#leg-0-to-options li b")).toHaveText([
    "BKK",
    "DMK",
    "KBV",
    "HKT",
  ]);
  await page.getByRole("option", { name: /^HKT / }).click();
  await expect(to).toHaveValue("Phuket");

  await to.fill("Atlantis");
  await expect(page.getByText(/No matching airports/)).toBeVisible();
  await page.getByRole("button", { name: "Review trip" }).click();
  await expect(to).toBeFocused();
  await expect(to).toHaveAccessibleDescription(
    "Type and choose an arrival city for your flight.",
  );
  expect(submissions).toEqual([]);
});

test("compact homepage search keeps Review trip on a laptop first screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  const review = page.getByRole("button", { name: "Review trip" });
  await expect(review).toBeVisible();
  const box = await review.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(720);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(1280);
});

test("homepage airport suggestions stay above the promotional marquees", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/");
  const to = page.getByRole("combobox", { name: "To", exact: true });
  await to.fill("in");
  await expect(
    page.getByRole("listbox", { name: "To airports" }),
  ).toBeVisible();
  await page.evaluate(() => {
    document
      .querySelector(".airport-menu:not([hidden])")
      ?.scrollIntoView({ block: "center" });
  });
  const hit = await page.evaluate(() => {
    const menu = document.querySelector<HTMLElement>(
      ".airport-menu:not([hidden])",
    );
    const marquees = document.querySelector<HTMLElement>(
      "#home .promo-marquees",
    );
    if (!menu || !marquees) return null;
    const menuBox = menu.getBoundingClientRect();
    const marqueeBox = marquees.getBoundingClientRect();
    const top = Math.max(menuBox.top, marqueeBox.top, 0);
    const bottom = Math.min(menuBox.bottom, marqueeBox.bottom, innerHeight);
    if (bottom - top < 8) return { overlap: false };
    const node = document.elementFromPoint(menuBox.left + 48, top + 8);
    return {
      overlap: true,
      inMenu: Boolean(node?.closest(".airport-menu")),
      promo: Boolean(node?.closest(".promo-marquees")),
    };
  });
  expect(hit?.overlap).toBe(true);
  expect(hit?.inMenu).toBe(true);
  expect(hit?.promo).toBe(false);
});

test("Hotels plans a stay locally and explains problems", async ({ page }) => {
  await page.goto("/");
  const submissions = watchSubmissions(page);
  await page.getByRole("tab", { name: "Hotels" }).click();
  const where = page.getByRole("combobox", { name: "Where to", exact: true });
  const review = page.getByRole("button", { name: "Review stay" });
  await review.click();
  await expect(where).toBeFocused();
  await expect(where).toHaveAccessibleDescription(
    "Type and choose where you’d like to stay.",
  );
  await where.fill("Himachal");
  await expect(page.locator("#stay-city-options li")).toHaveText([
    /Dharamshala/,
    /Manali/,
    /Shimla/,
  ]);
  await page.getByRole("option", { name: /Manali/ }).click();
  await expect(page.locator("#stay-city-detail")).toHaveText(
    "Himachal Pradesh, India",
  );

  const guests = page.getByRole("button", { name: /Rooms & guests/ });
  await guests.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "More rooms" }).click();
  await expect(
    dialog.getByRole("button", { name: "More rooms" }),
  ).toBeDisabled();
  await dialog.getByRole("button", { name: "More children" }).click();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(guests).toBeFocused();
  await expect(guests).toHaveAccessibleName(
    "Rooms & guests 3 Guests 2 rooms · 3 nights",
  );

  await review.click();
  await expect(dialog).toContainText("Review your stay");
  await expect(dialog).toContainText("Manali");
  await expect(dialog).toContainText("3 nights");
  await expect(dialog).toContainText("2 rooms, 2 adults, 1 child");
  await expect(dialog).toContainText("nothing has been booked");
  await audit(page);
  await dialog.getByRole("button", { name: "Edit stay" }).click();
  await expect(where).toBeFocused();
  expect(submissions).toEqual([]);
});

test("Bus plans a journey between Indian cities locally", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const submissions = watchSubmissions(page);
  await page.getByRole("tab", { name: "Bus" }).click();
  const from = page.getByRole("combobox", { name: "From", exact: true });
  const to = page.getByRole("combobox", { name: "To", exact: true });
  await expect(from).toHaveAttribute("id", "bus-from");
  await from.fill("Rajasthan");
  await expect(page.locator("#bus-from-options li")).toHaveText([
    /Jaipur/,
    /Jaisalmer/,
    /Jodhpur/,
    /Udaipur/,
  ]);
  await page.getByRole("option", { name: /Jaipur/ }).click();
  await to.fill("dubai");
  await expect(page.getByText(/No matching places/)).toBeVisible();
  await to.fill("Udai");
  await to.press("Enter");
  await expect(to).toHaveValue("Udaipur");
  await page.getByRole("button", { name: /Passengers/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "More passengers" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Review trip" }).click();
  await expect(dialog).toContainText("Review your bus journey");
  await expect(dialog).toContainText("Jaipur to Udaipur");
  await expect(dialog).toContainText("2 passengers");
  await audit(page);
  await dialog.getByRole("button", { name: "Done" }).click();
  await page
    .getByRole("button", { name: "Swap departure and destination cities" })
    .click();
  await expect(from).toHaveValue("Udaipur");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  expect(submissions).toEqual([]);
});

test("WEB-02 both home logos preserve the active search and skip route loading", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Hotels" }).click();
  await expect(page.locator(".brand-group button")).toHaveCount(0);
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.querySelector(".route-loading"))
        document.body.dataset.loaded = "yes";
    }).observe(document.body, { childList: true, subtree: true });
    document.body.dataset.loaded = "no";
  });
  for (const selector of [".brand-group a", ".footer-brand a"]) {
    await page.locator(selector).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator("body")).toHaveAttribute("data-loaded", "no");
    await expect(page.getByRole("tab", { name: "Hotels" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  }
});
for (const touch of [false, true]) {
  test(`WEB-02 destination previews receive ${touch ? "a tap" : "a click"} with motion enabled`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      hasTouch: touch,
      reducedMotion: "no-preference",
      viewport: { width: touch ? 390 : 1440, height: 880 },
    });
    try {
      await page.addInitScript(() =>
        sessionStorage.setItem("americco.intro", "seen"),
      );
      await page.goto("/");
      const card = page.locator(".deck [data-front] .deck-action");
      await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
      if (touch) await card.tap();
      else await card.click();
      const preview = page.getByRole("dialog", { name: "Bali" });
      await expect(preview).toBeVisible();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator(".route-loading")).toHaveCount(0);
      await page.mouse.move(5, 5);
      await page.waitForTimeout(2250);
      await expect(card).toHaveAttribute("aria-label", "Explore Bali");
      const link = preview.getByRole("link", { name: "View destination" });
      await expect(link).toHaveAttribute(
        "href",
        "/destinations/indonesia/bali",
      );
      if (touch) await link.tap();
      else await link.click();
      await expect(page).toHaveURL(/destinations\/indonesia\/bali$/);
      await expect(page.locator("h1")).toContainText("Bali");
    } finally {
      await page.close();
    }
  });
}
