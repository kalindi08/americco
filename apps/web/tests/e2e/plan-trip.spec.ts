import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = {
  Beach: "/holidays?style=beach",
  Mountains: "/holidays?style=mountains",
  Culture: "/holidays?style=culture",
  City: "/holidays?style=city",
  Pilgrimage: "/packages/pilgrimage",
  Wildlife: "/experiences/wildlife",
};

for (const width of [320, 390, 1440]) {
  test("Travel style picker at " + width + "px", async ({ page }) => {
    const mobile = width < 600;
    await page.setViewportSize({ width, height: width === 320 ? 568 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#home");
    const opener = page.locator(mobile ? ".open-menu" : ".plan-action");
    await opener.click();
    if (mobile) await page.locator(".menu-drawer .plan-fill").click();
    const dialog = page.getByRole("dialog", { name: "Plan a trip" });
    const cards = dialog.locator(".trip-styles a");
    await expect(cards).toHaveText(Object.keys(routes));
    for (const [name, href] of Object.entries(routes)) {
      await expect(
        dialog.getByRole("link", { name, exact: true }),
      ).toHaveAttribute("href", href);
    }
    const boxes = await cards.evaluateAll(async (links) =>
      Promise.all(
        links.map(async (link) => {
          await link.querySelector("img")!.decode();
          const { y, height } = link.getBoundingClientRect();
          return { y, height, overflow: link.scrollWidth > link.clientWidth };
        }),
      ),
    );
    expect(new Set(boxes.map((card) => card.y)).size).toBe(mobile ? 3 : 2);
    expect(
      boxes.every(
        (card) => !card.overflow && card.height <= (mobile ? 125 : 165),
      ),
    ).toBe(true);
    expect(
      await dialog.evaluate(
        (node) =>
          node.scrollHeight <= node.clientHeight &&
          node.scrollWidth <= node.clientWidth &&
          node.clientWidth <= 840 &&
          !node.getAnimations({ subtree: true }).length,
      ),
    ).toBe(true);
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(cards.first()).toBeFocused();
    const result = await new AxeBuilder({ page })
      .include(".trip-dialog")
      .analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  });
}

test("Plan action fill, card stagger, hover and dismissal", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#home");
  const opener = page.locator(".plan-action");
  await opener.hover();
  await expect
    .poll(() =>
      opener.evaluate((node) => getComputedStyle(node, "::before").left),
    )
    .toBe("0px");
  await opener.click();
  const cards = page.locator(".trip-styles li");
  await expect(cards).toHaveCount(6);
  expect(
    await cards.evaluateAll((items) =>
      items.map((item) => getComputedStyle(item).animationDelay),
    ),
  ).toEqual(["0s", "0.06s", "0.12s", "0.18s", "0.24s", "0.3s"]);
  const first = cards.first().getByRole("link");
  await first.dispatchEvent("pointerdown", { pointerType: "touch" });
  await expect(first).toHaveCSS("transform", "matrix(0.97, 0, 0, 0.97, 0, 0)");
  await first.dispatchEvent("pointercancel", { pointerType: "touch" });
  await expect(first).not.toHaveAttribute("data-pressed", "true");
  await first.hover();
  await expect(first).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -4)");
  await expect(first.locator("img")).toHaveCSS(
    "transform",
    "matrix(1.08, 0, 0, 1.08, 0, 0)",
  );
  await expect(first.locator("svg").last()).toHaveCSS(
    "transform",
    "matrix(1, 0, 0, 1, 6, 0)",
  );
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(opener).toBeFocused();
});
