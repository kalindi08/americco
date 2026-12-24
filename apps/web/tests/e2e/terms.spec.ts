import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

test("WEB-06 terms page publishes the owner document", async ({ page }) => {
  const response = await page.goto("/terms");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Terms and conditions", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toContainText("100% of holiday cost");
  await expect(
    page.getByRole("heading", { name: "Terms & Conditions", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "All packages are subject to applicable Terms & Conditions. By making a payment, the customer confirms acceptance of all applicable terms and conditions.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Refund Claims", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "In case of package cancellation, customers must submit their refund claim within 72 hours of cancellation. Refunds will be processed as per the applicable cancellation and refund policy.",
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Cancellation policy", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('"Company" means Connaught Place Services LLP'),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Terms and conditions", exact: true })
    .click();
  await expect(page).toHaveURL(/\/terms$/);
});

for (const width of [320, 390, 768, 1440]) {
  test(`WEB-06 terms layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("/terms");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (width === 390 || width === 1440) {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test("WEB-06 stacked contents opens the matching terms section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/terms");
  const stacked = await page.evaluate(() => {
    const contents = document.querySelector(".legal-contents");
    const article = document.querySelector(".legal-doc");
    return {
      contentsHeight: contents?.getBoundingClientRect().height ?? 0,
      articleTop: article?.getBoundingClientRect().top ?? 0,
    };
  });
  expect(stacked.contentsHeight).toBeLessThan(80);
  expect(stacked.articleTop).toBeLessThan(900);
  await expect(
    page.getByRole("heading", { name: "Payment schedule", exact: true }),
  ).toBeVisible();
  await page.locator(".legal-contents-panel > summary").click();
  await page
    .getByRole("navigation", { name: "Contents" })
    .getByRole("link", { name: "Cancellation policy", exact: true })
    .click();
  await expect(page).toHaveURL(/\/terms#cancellation$/);
  await expect(
    page.getByRole("heading", { name: "Cancellation policy", exact: true }),
  ).toBeInViewport();
});

test("WEB-06 desktop contents jumps to the matching section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/terms");
  await page
    .getByRole("navigation", { name: "Contents" })
    .getByRole("link", { name: "Cancellation policy", exact: true })
    .click();
  await expect(page).toHaveURL(/\/terms#cancellation$/);
  await expect(
    page.getByRole("heading", { name: "Cancellation policy", exact: true }),
  ).toBeInViewport();
});

test("WEB-06 legacy terms URL redirects", async ({ request }) => {
  const response = await request.get("/terms-conditions.php", {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toMatch(/\/terms$/);
});
