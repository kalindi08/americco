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
