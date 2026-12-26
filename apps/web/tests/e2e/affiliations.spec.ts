import { expect, test } from "@playwright/test";

test("Phase 7 public footer shows labelled sample affiliations", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(page.locator(".site-footer")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Travel affiliations" }),
  ).toBeVisible();
  await expect(page.locator(".footer-recognition")).toBeVisible();
  await expect(
    page.getByText(
      "Sample marks for preview. Verified affiliations will replace these.",
    ),
  ).toBeVisible();
  await expect(
    page.locator(".footer-recognition img[alt='Development fixture mark A']"),
  ).toHaveCount(1);
  await expect(page.getByText("IATA")).toHaveCount(0);
  await expect(page.getByText("Ministry of Tourism")).toHaveCount(0);
});
