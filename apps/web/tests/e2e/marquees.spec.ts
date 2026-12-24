import { expect, test } from "@playwright/test";

// Measure moving offers from their initial positions in a returning session.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("americco.intro", "seen"),
  );
});

for (const width of [375, 768, 1024, 1440, 1920]) {
  test(`homepage marquees at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("/");
    const offers = page.locator(".promo-offers");
    await expect(offers).toBeVisible();
    await expect(
      offers.getByRole("heading", { name: "Live offers" }),
    ).toBeVisible();
    const israel = page.locator(".promo-israel");
    await expect(israel).toBeVisible();
    await expect(
      israel.getByRole("heading", { name: "Discover Israel" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Featured destinations" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    for (const row of [offers, israel]) {
      const box = await row.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(46);
      expect(box?.height).toBeLessThanOrEqual(48);
    }
  });
}

test("Live offers marquee opens a preview dialog and restores focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Pause live offers" }).click();
  await expect(
    page.getByRole("button", { name: "Play live offers" }),
  ).toBeVisible();
  const maldives = page
    .locator(".promo-offers")
    .getByRole("button", { name: "Maldives", exact: true });
  await maldives.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Maldives" })).toBeVisible();
  await expect(dialog.getByRole("img")).toBeVisible();
  await expect(
    dialog.getByText("No price, discount or availability"),
  ).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: "Explore destination" }),
  ).toHaveAttribute("href", "/destinations/maldives");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(maldives).toBeFocused();
});

test("Live offers dialog keeps its action reachable at 375px", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Pause live offers" }).click();
  await page
    .locator(".promo-offers")
    .getByRole("button", { name: "Maldives", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  const cta = dialog.getByRole("link", { name: "Explore destination" });
  await cta.scrollIntoViewIfNeeded();
  await expect(cta).toBeVisible();
  await expect(dialog.getByRole("img")).toBeVisible();
});

test("Israel marquee opens a campaign dialog and restores focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Pause Discover Israel" }).click();
  await expect(
    page.getByRole("button", { name: "Play Discover Israel" }),
  ).toBeVisible();
  const jerusalem = page
    .locator(".promo-israel")
    .getByRole("button", { name: "Jerusalem" });
  await jerusalem.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("heading", { name: "Jerusalem" }),
  ).toBeVisible();
  await expect(dialog.getByRole("img")).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: "Explore destination" }),
  ).toHaveAttribute("href", "/destinations/israel");
  await expect(dialog.getByText("No published package")).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: "Explore destination" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(jerusalem).toBeFocused();
});

test("Israel campaign dialog keeps its action reachable at 375px", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Pause Discover Israel" }).click();
  await page
    .locator(".promo-israel")
    .getByRole("button", { name: "Jerusalem" })
    .click();
  const dialog = page.getByRole("dialog");
  const cta = dialog.getByRole("link", { name: "Explore destination" });
  await cta.scrollIntoViewIfNeeded();
  await expect(cta).toBeVisible();
  await expect(dialog.getByRole("img")).toBeVisible();
});

test("reduced motion stops the Israel marquee", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Pause Discover Israel" }),
  ).toHaveCount(0);
  const track = page.locator(".promo-israel .logoloop__track");
  const first = await track.evaluate(
    (node) => getComputedStyle(node).transform,
  );
  await page.waitForTimeout(400);
  const second = await track.evaluate(
    (node) => getComputedStyle(node).transform,
  );
  expect(second).toBe(first);
});

test("Israel marquee animates and pauses on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".promo-israel").scrollIntoViewIfNeeded();
  const track = page.locator(".promo-israel .logoloop__track");
  const start = await track.evaluate(
    (node) => getComputedStyle(node).transform,
  );
  await expect
    .poll(async () =>
      track.evaluate((node) => getComputedStyle(node).transform),
    )
    .not.toBe(start);
  await page.locator(".promo-israel .logoloop").hover();
  const paused = await track.evaluate(
    (node) => getComputedStyle(node).transform,
  );
  await page.waitForTimeout(400);
  expect(await track.evaluate((node) => getComputedStyle(node).transform)).toBe(
    paused,
  );
});

test("Israel marquee can be paused from the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Pause Discover Israel" });
  await expect(pause).toHaveText("Pause");
  await pause.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Play Discover Israel" }),
  ).toHaveAttribute("aria-pressed", "true");
});
