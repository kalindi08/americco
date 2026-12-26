import { expect, test } from "@playwright/test";

test("Phase 8 public footer shows labelled sample payment marks", async ({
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
      "Sample payment marks for preview. Verified FastMyTrip methods will replace these.",
    ),
  ).toBeVisible();
  await expect(
    page.locator(".footer-payments img[alt='Development payment fixture A']"),
  ).toHaveCount(1);
  await expect(page.getByText("Visa")).toHaveCount(0);
  await expect(page.getByText("PayPal")).toHaveCount(0);
  await expect(page.getByText("RuPay")).toHaveCount(0);
});
