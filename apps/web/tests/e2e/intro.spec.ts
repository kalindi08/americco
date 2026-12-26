import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

const art = /\/americco-holidays\.[^/]+\.webp$/;

for (const [width, height] of [
  [320, 640],
  [768, 1024],
  [1440, 900],
] as const) {
  test(`WEB-02 intro reveals the rendered homepage at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const dialog = page.getByRole("dialog", {
      name: "Welcome to Americco Holidays",
    });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Skip intro" }),
    ).toBeFocused();
    await expect(dialog.locator("img")).toHaveJSProperty("naturalWidth", 1536);
    await expect(page.locator(".spotlight")).toBeAttached();
    const greetings = dialog.locator(".intro-greeting");
    await expect(greetings).toHaveText([
      "Hello",
      "नमस्ते",
      "שלום",
      "你好",
      "Habari",
    ]);
    await expect(greetings.nth(2)).toHaveAttribute("dir", "rtl");
    // Capture the greeting order on the browser's animation timeline.
    const delays = await greetings.evaluateAll((nodes) =>
      nodes.map(
        (element) => element.getAnimations()[0]?.effect?.getTiming().delay,
      ),
    );
    expect(delays).toEqual([960, 1200, 1440, 1680, 1920]);
    await expect(page.locator(".location")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".intro-welcome")!).opacity ===
        "1",
      {},
      { timeout: 4000 },
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await expect(dialog).toBeHidden();
    await expect(page.locator(".location")).toHaveAttribute("aria-live", "off");
    await expect(page.locator(".location")).toContainText("Phi Phi");
    await expect(
      page.getByRole("button", { name: "Next photograph", exact: true }),
    ).toBeVisible();
  });
}

test("WEB-02 skip works before hydration and consumes the session", async ({
  page,
}) => {
  let requests = 0;
  page.on("request", (request) => {
    if (art.test(request.url())) requests++;
  });
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Skip intro" }).press("Enter");
  await expect(page.locator(".home-intro")).toBeHidden();
  await page.unroute("**/*.js");
  await page.reload();
  await expect(page.locator(".home-intro")).toBeHidden();
  expect(requests).toBe(1);
});

test("WEB-02 reduced motion bypasses the artwork entirely", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".home-intro")).toBeHidden();
  await expect(page.locator(".home-intro img")).not.toHaveAttribute("src");
  await expect(
    page.getByRole("button", { name: "Next photograph", exact: true }),
  ).toBeVisible();
});

test("WEB-02 a broken logo releases the homepage", async ({ page }) => {
  await page.route(art, (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".home-intro")).toBeHidden({ timeout: 1500 });
  await page
    .getByRole("button", { name: "Next photograph", exact: true })
    .click();
  await expect(page.locator(".location")).toContainText("Zermatt");
});

test("WEB-02 the independent deadline releases a stalled intro", async ({
  page,
}) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".home-intro")).toBeVisible();
  await expect(page.locator(".home-intro")).toBeHidden({ timeout: 5000 });
  await expect(page.locator(".spotlight")).toBeVisible();
});

test("WEB-02 Escape and a mid-intro motion preference change both dismiss the intro", async ({
  page,
}) => {
  await page.goto("/");
  const intro = page.locator(".home-intro");
  await expect(intro).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(intro).toBeHidden();
  await page.evaluate(() => sessionStorage.removeItem("americco.intro"));
  await page.goto("/");
  await expect(intro).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(intro).toBeHidden({ timeout: 1500 });
});

test("WEB-02 navigating home from another page skips the intro", async ({
  page,
}) => {
  await page.goto("/destinations");
  await page.locator("a[href='/']").first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".spotlight")).toBeVisible();
  await expect(page.locator(".home-intro")).toBeHidden();
});
