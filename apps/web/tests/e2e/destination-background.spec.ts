import { expect, test } from "@playwright/test";

test("WEB-02 background keeps a decoded photo during rapid changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const background = page.locator(".deck-background");
  await background.scrollIntoViewIfNeeded();
  const base = background.locator(".base img");
  await expect(base).toHaveAttribute("src", /temple/);
  await expect(background.locator("img")).toHaveCount(3);
  await expect(background).toHaveAttribute("aria-hidden", "true");
  await expect(background).toHaveCSS("pointer-events", "none");

  const deck = page.locator(".deck");
  await deck.press("ArrowRight");
  const fading = background.locator(".incoming .fade-content");
  await expect(fading).toHaveCSS("animation-duration", "0.9s");
  await expect(base).toHaveAttribute("src", /temple/);
  await deck.press("ArrowRight");
  await deck.press("ArrowRight");
  await deck.press("ArrowLeft");
  await expect(
    page.getByRole("button", { name: "Show Switzerland" }),
  ).toHaveAttribute("aria-current", "true");
  await expect(base).toHaveAttribute("src", /alpine/);
  await expect(background.locator("img")).toHaveCount(3);
  await expect(fading).toHaveCount(0);
});

test("WEB-02 failed backgrounds fall back to navy or the last photo and recover without motion", async ({
  page,
}) => {
  await page.route(/\/(temple|alpine)[^/]*\.webp$/, (route) => route.abort());
  await page.goto("/");
  const background = page.locator(".deck-background");
  await background.scrollIntoViewIfNeeded();
  const base = background.locator(".base img");
  const failed = background.locator('img[src*="temple"]');
  await expect(failed).toHaveJSProperty("complete", true);
  await expect(failed).toHaveJSProperty("naturalWidth", 0);
  await expect(base).toHaveCount(0);
  const next = page.getByRole("button", { name: "Next destination" });
  await next.click();
  await expect(base).toHaveAttribute("src", /dubai/);
  await expect(background.locator(".base .fade-content")).toHaveCSS(
    "animation-name",
    "none",
  );
  await next.click();
  await expect(background.locator('img[src*="alpine"]')).toHaveJSProperty(
    "complete",
    true,
  );
  await expect(base).toHaveAttribute("src", /dubai/);
  await next.click();
  await expect(base).toHaveAttribute("src", /jaipur/);
  await page.getByRole("button", { name: /View all destinations/ }).click();
  await expect(background).toHaveCount(0);
});
