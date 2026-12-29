import { expect, test } from "@playwright/test";

test("WEB-02 cover advances every 3.5 seconds and destination cards every 2 seconds", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-12-24T09:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-24T09:00:01Z"));
  await page.setViewportSize({ width: 390, height: 650 });
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).press("Enter");
  const location = page.locator(".location");
  const front = page.locator(".deck-dots [aria-current]");
  await expect(location).toHaveAttribute("aria-live", "off");
  await page.clock.fastForward(3499);
  await expect(location).toContainText("Phi Phi");
  await page.clock.fastForward(1);
  await expect(location).toContainText("Zermatt");
  await page.clock.fastForward(3500);
  await expect(location).toContainText("Cappadocia");
  await expect(front).toHaveAttribute("aria-label", "Show Bali");

  await page
    .locator(".deck")
    .evaluate((element) =>
      element.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await expect(location).toHaveAttribute("aria-live", "polite");
  await page.clock.fastForward(1999);
  await expect(front).toHaveAttribute("aria-label", "Show Bali");
  await page.clock.fastForward(1);
  await expect(front).toHaveAttribute("aria-label", "Show Dubai");
  await page.clock.fastForward(2000);
  await expect(front).toHaveAttribute("aria-label", "Show Switzerland");
  await expect(location).toContainText("Cappadocia");
  await page.locator(".deck").focus();
  await page.clock.fastForward(4000);
  await expect(front).toHaveAttribute("aria-label", "Show Switzerland");
});

test("WEB-02 reduced motion keeps both galleries manual", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1600 });
  await page.clock.install();
  await page.goto("/");
  await page
    .getByRole("button", { name: "Next photograph", exact: true })
    .click();
  await page.getByRole("button", { name: "Next destination" }).click();
  await page.clock.fastForward(6000);
  await expect(page.locator(".location")).toContainText("Zermatt");
  await expect(page.locator(".deck-dots [aria-current]")).toHaveAttribute(
    "aria-label",
    "Show Dubai",
  );
});

test("WEB-02 the card stack fits before hydration", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  try {
    await page.goto("/");
    await expect(page.locator(".deck")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  } finally {
    await page.close();
  }
});

test("WEB-02 delayed cover requests keep the previous photo and respect rapid taps", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/mountains-small\.[^/]+\.webp$/, async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/#home", { waitUntil: "domcontentloaded" });
  const panels = page.locator(".cover-photo");
  const next = page.getByRole("button", {
    name: "Next photograph",
    exact: true,
  });
  const location = page.locator(".location");
  await expect(panels.locator("img")).toHaveCount(2);
  await next.click();
  await expect(panels.locator("[data-ag-pending]")).toHaveCount(1);
  await expect(location).toContainText("Phi Phi");
  await next.click();
  await expect(location).toContainText("Cappadocia");
  release();
  await expect(panels.locator(".ag-panel--active img")).toHaveAttribute(
    "alt",
    /Cappadocia/,
  );
  await next.click();
  await next.click();
  await expect(location).toContainText("Santorini");
  await expect(panels.locator(".ag-panel--active")).toHaveAttribute(
    "data-ag-index",
    "4",
  );
  expect(await panels.locator("img").count()).toBeLessThanOrEqual(3);
});

test("WEB-02 an unavailable photo is skipped without showing a blank panel", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/\/mountains-small\.[^/]+\.webp$/, (route) => route.abort());
  await page.goto("/#home");
  await page
    .getByRole("button", { name: "Next photograph", exact: true })
    .click();
  await expect(page.locator(".location")).toContainText("Cappadocia");
  await expect(page.locator(".ag-panel--active img")).toHaveJSProperty(
    "naturalWidth",
    900,
  );
});

test("WEB-02 a stalled cover cannot block autoplay or replace a newer photo", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-24T09:00:00Z") });
  await page.clock.pauseAt(new Date("2026-12-24T09:00:01Z"));
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/mountains-small\.[^/]+\.webp$/, async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/#home", { waitUntil: "domcontentloaded" });
    const caption = page.locator(".location");
    await expect(caption).toHaveAttribute("aria-live", "off");
    await page.clock.fastForward(3500);
    await expect(page.locator("[data-ag-pending]")).toHaveCount(1);
    await expect(caption).toContainText("Phi Phi");
    await page.clock.fastForward(3500);
    await expect(caption).toContainText("Cappadocia");
  } finally {
    release();
  }
  await page.clock.fastForward(3500);
  await expect(page.locator(".location")).toContainText("Machu Picchu");
});
