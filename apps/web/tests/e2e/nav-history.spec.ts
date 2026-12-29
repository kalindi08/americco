import { expect, test, type Page, type Locator } from "@playwright/test";

async function visit(page: Page, link: Locator) {
  await expect(link).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await link.evaluate((a) => {
    a.scrollIntoView({ block: "center", inline: "nearest" });
    // The browser can still move the page between centring and the click.
    // This mark also disappears on a full document reload.
    a.addEventListener(
      "click",
      () => performance.mark("card-click", { detail: window.scrollY }),
      { once: true },
    );
  });
  const source = page.url();
  const destination = await link.evaluate((a: HTMLAnchorElement) => a.href);
  await link.click();
  await page.waitForURL(destination);
  await expect(page.locator("main h1").first()).toBeVisible();
  const position = await page.evaluate(() => {
    const mark = performance.getEntriesByName("card-click").at(-1);
    return mark instanceof PerformanceMark ? Number(mark.detail) : null;
  });
  expect(position).not.toBeNull();
  return async () => {
    await page.waitForURL(source);
    await expect(link).toBeInViewport();
    await expect(link).toBeFocused();
    await expect
      .poll(async () =>
        Math.abs(position! - (await page.evaluate(() => window.scrollY))),
      )
      .toBeLessThan(4);
  };
}

for (const width of [1440, 390]) {
  test.describe(`UX-05 at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });
    test("filtered results and browser Forward retain separate positions", async ({
      page,
    }) => {
      await page.goto("/holidays?style=culture");
      const link = page.locator(".catalog-results .trip-title a").first();
      const restored = await visit(page, link);
      const detail = page.url();
      await page.evaluate(() => window.scrollTo(0, 520));
      await page.goBack();
      await restored();
      await page.goForward();
      await page.waitForURL(detail);
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(520);
      await page.locator(".page-back").click();
      await restored();
    });

    test("a destination opens and returns to the clicked card", async ({
      page,
    }) => {
      await page.goto("/destinations?page=2");
      const restored = await visit(
        page,
        page.locator(".catalog-results .place-link").nth(4),
      );
      await page.locator(".page-back").click();
      await restored();
    });

    test("a related carousel retains its horizontal position", async ({
      page,
    }) => {
      await page.goto("/holidays/temples-and-terraces-of-bali");
      const track = page.locator(".catalog-related [data-carousel]");
      const left = () => track.evaluate((el) => el.scrollLeft);
      await page.locator(".catalog-related .morph-arrow").last().click();
      await expect.poll(left).toBeGreaterThan(10);
      const offset = await left();
      const restored = await visit(page, track.locator(".trip-title a").nth(1));
      await page.locator(".page-back").click();
      await restored();
      await expect.poll(left).toBe(offset);
    });
  });
}

test("an untrusted previous page uses a safe parent and drops unrelated query fields", async ({
  page,
}) => {
  await page.goto("data:text/html,Previous site");
  await page.goto("/destinations/india/goa?next=https://example.invalid/");
  await page.locator(".page-back").click();
  await expect(page).toHaveURL("/destinations/india");
});
