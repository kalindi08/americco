import { expect, test } from "@playwright/test";

test("Phase 8 public footer shows FastMyTrip payment categories", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(page.locator(".site-footer")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Payment options via FastMyTrip" }),
  ).toBeVisible();
  await expect(page.locator(".footer-payments")).toBeVisible();
  await expect(
    page.getByText(
      "Available payment methods may vary by booking and destination.",
    ),
  ).toBeVisible();
  const strip = page.locator(".footer-payments");
  await strip.scrollIntoViewIfNeeded();
  const marks = strip.getByRole("img");
  await expect(marks).toHaveCount(5);
  const labels = [
    "Credit cards",
    "Debit cards",
    "UPI",
    "Net banking",
    "Bank transfer",
  ];
  for (const [index, label] of labels.entries()) {
    await expect(marks.nth(index)).toHaveAccessibleName(label);
    await expect(marks.nth(index)).toHaveJSProperty("complete", true);
    await marks.nth(index).evaluate((img: HTMLImageElement) => img.decode());
  }
  await expect(strip.locator('img[alt*="wallet" i]')).toHaveCount(0);
  await expect(page.getByText("Visa")).toHaveCount(0);
  await expect(page.getByText("PayPal")).toHaveCount(0);
  await expect(page.getByText("RuPay")).toHaveCount(0);
});
