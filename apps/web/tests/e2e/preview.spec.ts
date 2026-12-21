import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

for (const width of [320, 375, 390, 768, 1024, 1440]) {
  test("INF-02 preview at " + width + "px", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
    const response = await page.goto("/foundation");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    const policy = response?.headers()["content-security-policy"];
    expect(policy).toContain("'nonce-");
    expect(policy).not.toContain("unsafe-");
    await expect(page.getByRole("status")).toContainText("API connected");
    await expect(page.getByRole("status")).toContainText("mock mode");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const check = page.getByRole("button", { name: "Check again" });
    await page.keyboard.press("Tab");
    await expect(check).toBeFocused();
    await expect(check).toHaveCSS("outline-style", "solid");
    expect((await check.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    if (width === 320 || width === 1440) {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
    await Promise.all([
      page.waitForEvent("load"),
      page.keyboard.press("Enter"),
    ]);
    await expect(page.getByRole("status")).toContainText("API connected");
    expect(errors).toEqual([]);
  });
}
