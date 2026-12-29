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
    await expect(dialog.locator("img")).toHaveJSProperty(
      "naturalWidth",
      width < 640 ? 900 : 1536,
    );
    await expect(page.locator(".spotlight")).toBeAttached();
    const greetings = dialog.locator(".intro-greeting");
    await expect(greetings).toHaveText([
      "Hello",
      "नमस्ते",
      "שלום",
      "مرحباً",
      "你好",
      "Habari",
    ]);
    await expect(greetings.nth(2)).toHaveAttribute("dir", "rtl");
    await expect(greetings.nth(3)).toHaveAttribute("lang", "ar");
    await expect(greetings.nth(3)).toHaveAttribute("dir", "rtl");
    // Capture the greeting order on the browser's animation timeline.
    const delays = await greetings.evaluateAll((nodes) =>
      nodes.map(
        (element) => element.getAnimations()[0]?.effect?.getTiming().delay,
      ),
    );
    expect(delays).toEqual([960, 1160, 1360, 1560, 1760, 1960]);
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

test("WEB-02 delayed artwork never overlaps the welcome with greetings", async ({
  page,
}) => {
  await page.route(art, async (route) => {
    // Hold the response while it downloads so the delay doesn't add local
    // server latency to the 350ms and accidentally exercise the 500ms fallback.
    const [response] = await Promise.all([
      route.fetch(),
      new Promise((resolve) => setTimeout(resolve, 350)),
    ]);
    await route.fulfill({ response });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const intro = page.locator(".home-intro");
  await expect(intro).toBeVisible();
  const frames = await intro.evaluate(async (dialog) => {
    let overlap = false;
    let welcome = false;
    let unveiled = false;
    const visible = (node: Element) =>
      Number(getComputedStyle(node).opacity) > 0.05;
    while (dialog.hasAttribute("open")) {
      await new Promise(requestAnimationFrame);
      const greeting = Array.from(
        dialog.querySelectorAll(".intro-greeting"),
      ).some(visible);
      const message = visible(dialog.querySelector(".intro-welcome")!);
      overlap ||= greeting && message;
      welcome ||= message;
      unveiled ||=
        visible(dialog.querySelector(".intro-paper")!) &&
        visible(dialog.querySelector("img")!);
    }
    return { overlap, welcome, unveiled };
  });
  expect(frames).toEqual({ overlap: false, welcome: true, unveiled: true });
});

test("WEB-02 mobile artwork arriving late cannot restart or cut off the intro", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  try {
    const page = await context.newPage();
    await page.route(art, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1350));
      await route.continue();
    });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const dialog = page.locator(".home-intro");
    await expect(dialog).toHaveAttribute("data-playing", "fallback");
    await expect(dialog.locator(".intro-wordmark")).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(dialog.locator("img")).toHaveJSProperty("naturalWidth", 900);
    await expect(dialog).toHaveAttribute("data-playing", "fallback");
    await expect(dialog.locator(".intro-welcome")).toHaveCSS("opacity", "1");
    await expect(dialog).toBeHidden();
    await expect(page.locator(".location")).toContainText("Phi Phi");
    await page.reload();
    await expect(dialog).toBeHidden();
  } finally {
    await context.close();
  }
});
