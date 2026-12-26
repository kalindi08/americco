import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("americco.intro", "seen");
  });
}

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((item) => item.id)).toEqual([]);
}

test("Phase 4 dock is global on public pages and hidden for staff", async ({
  page,
}) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  await page
    .getByRole("heading", { name: "Featured destinations" })
    .scrollIntoViewIfNeeded();
  const dock = page.getByRole("toolbar", { name: "Travel actions" });
  await expect(dock).toBeVisible({ timeout: 4000 });
  await expect(
    dock.getByRole("button", { name: "Search trips" }),
  ).toBeVisible();
  await expect(dock.getByRole("button", { name: "Call us" })).toBeVisible();
  await expect(
    dock.getByRole("button", { name: "WhatsApp Chat" }),
  ).toBeVisible();
  await expect(page.locator('a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(
    0,
  );
  await page.goto("/destinations");
  await expect(
    page.getByRole("toolbar", { name: "Travel actions" }),
  ).toBeVisible({ timeout: 4000 });
  await page.goto("/staff/login");
  await expect(
    page.getByRole("toolbar", { name: "Travel actions" }),
  ).toHaveCount(0);
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`Phase 4 dock fits at ${width}px`, async ({ page }) => {
    await skipIntro(page);
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("/holidays");
    await expect(
      page.getByRole("heading", { name: "Holiday packages" }),
    ).toBeVisible();
    const dock = page.getByRole("toolbar", { name: "Travel actions" });
    const blocked = await page
      .locator(".travel-action-landmark")
      .evaluate((node) => node.classList.contains("is-blocked"));
    if (blocked) await expect(dock).toBeHidden();
    else await expect(dock).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    await audit(page);
  });
}

test("Phase 4 search overlay finds a published holiday", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/about");
  await page.getByRole("button", { name: "Search trips" }).click();
  const dialog = page.getByRole("dialog", { name: "Search trips" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.getByRole("heading", { name: "About Americco Holidays" }).click();
  await page.keyboard.press("Control+K");
  await expect(
    page.getByRole("dialog", { name: "Search trips" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: "Beach", exact: true }),
  ).toHaveAttribute("href", "/experiences/beach");
  const interest = dialog.locator(".dock-search-chips a[href*='interest=']");
  if (await interest.count()) {
    await expect(interest.first()).toHaveAttribute(
      "href",
      /\/destinations\?interest=/,
    );
  }
  await dialog.getByRole("combobox").fill("Bali");
  await expect(dialog.getByRole("option", { name: /Bali/i })).toBeVisible();
  await dialog.getByRole("option", { name: /Bali/i }).click();
  await expect(page).toHaveURL(/\/holidays\/temples-and-terraces-of-bali/);
});

test("Phase 4 callback form waits for a backend reference", async ({
  page,
}) => {
  await skipIntro(page);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Request callback" }).click();
  const form = page.getByRole("form", { name: "Callback request" });
  await form.getByLabel("Full name").fill("Asha Test");
  await form.getByLabel("Phone").fill("9876543210");
  await form.getByRole("checkbox").check();
  await page.waitForTimeout(3200);
  await form.getByRole("button", { name: "Request callback" }).click();
  await expect(page.getByText("Callback request received")).toBeVisible();
  await expect(page.getByText(/Reference /)).toBeVisible();
  await expect(page).not.toHaveURL(/Asha|98765/);
});

test("Phase 4 support links close the panel after navigation", async ({
  page,
}) => {
  await skipIntro(page);
  await page.goto("/about");
  await page.getByRole("button", { name: "Travel support" }).click();
  const support = page.getByRole("dialog", { name: "Travel support" });
  await expect(support).toBeVisible();
  await support.getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact/);
  await expect(support).toHaveCount(0);
});

test("Phase 4 idle labels rotate and pause on hover", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "no-preference" });
  const page = await context.newPage();
  await skipIntro(page);
  await page.goto("/about");
  const dock = page.getByRole("toolbar", { name: "Travel actions" });
  await expect(dock).toBeVisible();
  const first = await dock
    .locator("button.is-expanded")
    .getAttribute("aria-label");
  await expect
    .poll(
      async () => dock.locator("button.is-expanded").getAttribute("aria-label"),
      {
        timeout: 8000,
      },
    )
    .not.toBe(first);
  await dock.getByRole("button", { name: "Plan a trip" }).hover();
  await expect(dock.locator("button.is-expanded")).toHaveAttribute(
    "aria-label",
    "Plan a trip",
  );
  await page.waitForTimeout(4000);
  await expect(dock.locator("button.is-expanded")).toHaveAttribute(
    "aria-label",
    "Plan a trip",
  );
  await page.getByRole("heading", { name: "About Americco Holidays" }).hover();
  await expect(dock.locator("button.is-expanded")).not.toHaveAttribute(
    "aria-label",
    "Plan a trip",
  );
  await context.close();
});

test("Phase 4 dock hides while the page scrolls and returns after idle", async ({
  page,
}) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/about");
  const dock = page.getByRole("toolbar", { name: "Travel actions" });
  await expect(dock).toBeVisible();
  await page.mouse.wheel(0, 360);
  await expect(page.locator(".travel-action-landmark")).toHaveClass(/is-away/);
  await expect(dock).toBeHidden();
  await expect(dock).toBeVisible({ timeout: 4000 });
  await expect(page.locator(".travel-action-landmark")).not.toHaveClass(
    /is-away/,
  );
});

test("Phase 4 detail quote stays clear of the dock at 390px", async ({
  page,
}) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/holidays/island-days-in-krabi");
  const quote = page.locator(".detail-mobile-inline").getByRole("link", {
    name: "Request a quote",
  });
  await quote.scrollIntoViewIfNeeded();
  await expect(quote).toBeVisible();
  const clear = await quote.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const dock = document.querySelector(".travel-action-landmark");
    if (!(dock instanceof HTMLElement)) return true;
    if (
      dock.classList.contains("is-blocked") ||
      dock.classList.contains("is-away")
    )
      return true;
    const bar = dock.getBoundingClientRect();
    return box.bottom <= bar.top || box.top >= bar.bottom;
  });
  expect(clear).toBe(true);
  await quote.click();
  await expect(page).toHaveURL(/#enquiry$/);
});

test("Phase 4 listing actions stay clear of the dock at 390px", async ({
  page,
}) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/holidays");
  const enquire = page
    .locator(".tour-card")
    .first()
    .getByRole("link", { name: "Enquire" });
  await enquire.scrollIntoViewIfNeeded();
  await expect(enquire).toBeVisible();
  const clear = await enquire.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const dock = document.querySelector(".travel-action-landmark");
    if (!(dock instanceof HTMLElement)) return true;
    if (
      dock.classList.contains("is-blocked") ||
      dock.classList.contains("is-away")
    )
      return true;
    const bar = dock.getBoundingClientRect();
    return box.bottom <= bar.top || box.top >= bar.bottom;
  });
  expect(clear).toBe(true);
  await enquire.click();
  await expect(page).toHaveURL(/\/contact\?destination=.+&package=/);
});

test("Phase 4 homepage keeps marquees and the search form clear of the dock", async ({
  page,
}) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  const dock = page.getByRole("toolbar", { name: "Travel actions" });
  await expect(dock).toBeHidden();
  await page
    .getByRole("heading", { name: "Featured destinations" })
    .scrollIntoViewIfNeeded();
  await expect(dock).toBeVisible({ timeout: 4000 });
  const clear = await page.evaluate(() => {
    const bar = document
      .querySelector(".travel-action-landmark")
      ?.getBoundingClientRect();
    const marquees = document
      .querySelector(".promo-marquees")
      ?.getBoundingClientRect();
    if (!bar || !marquees) return false;
    return marquees.bottom <= bar.top;
  });
  expect(clear).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(dock).toBeHidden();
  await page
    .getByRole("heading", { name: "Featured destinations" })
    .scrollIntoViewIfNeeded();
  await expect(dock).toBeVisible({ timeout: 4000 });
});

test("Phase 4 unpublished call and WhatsApp stay inactive", async ({
  page,
}) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/help");
  const callButton = page.getByRole("button", { name: "Call us" });
  await callButton.focus();
  await page.keyboard.press("Enter");
  const call = page.getByRole("dialog", { name: "Call us" });
  await expect(call).toBeVisible();
  await expect(
    call.getByText("No verified Americco telephone number is published."),
  ).toBeVisible();
  await expect(page.locator('a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(
    0,
  );
  await page.keyboard.press("Escape");
  const whatsappButton = page.getByRole("button", { name: "WhatsApp Chat" });
  await whatsappButton.focus();
  await page.keyboard.press("Enter");
  const whatsapp = page.getByRole("dialog", { name: "WhatsApp Chat" });
  await expect(whatsapp).toBeVisible();
  await expect(
    whatsapp.getByText("No verified WhatsApp Business number is published."),
  ).toBeVisible();
});

test("Phase 4 plan and support stay honest", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/help");
  await page.getByRole("button", { name: "Plan a trip" }).click();
  await expect(page.getByRole("dialog", { name: "Plan a trip" })).toBeVisible();
  await expect(
    page.getByRole("form", { name: "Holiday enquiry" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Travel support" }).click();
  const support = page.getByRole("dialog", { name: "Travel support" });
  await expect(support).toBeVisible();
  await expect(
    support.getByText(/No live chat agent is available/),
  ).toBeVisible();
  await expect(support.getByText(/online now|agent is online/i)).toHaveCount(0);
});
