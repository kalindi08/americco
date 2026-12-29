import { expect, test } from "@playwright/test";

test("Phase 7 public footer shows confirmed memberships as text", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(page.locator(".site-footer")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Travel affiliations" }),
  ).toBeVisible();
  await expect(page.locator(".footer-recognition")).toBeVisible();
  const membership = page.locator(".footer-recognition");
  await expect(membership.locator("img")).toHaveCount(0);
  await expect(membership.getByRole("listitem")).toHaveCount(5);
  for (const name of ["TAAI", "TAFI", "IAAI", "IATO", "OTOAI"]) {
    await expect(
      membership.getByText(name, { exact: true }).first(),
    ).toBeVisible();
  }
  await expect(membership).not.toContainText("Sample marks");
  await expect(page.getByText("IATA", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Ministry of Tourism")).toHaveCount(0);
});

test("CP7 and CP8 footer assets decode and both loops pause and resume", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about");
  for (const [selector, sign] of [
    [".footer-recognition", -1],
    [".footer-payments", 1],
  ] as const) {
    const strip = page.locator(selector);
    await strip.scrollIntoViewIfNeeded();
    await strip
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
      );
    const track = strip.locator(".logoloop__track");
    const offset = () =>
      track.evaluate(
        (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41,
      );
    const start = await offset();
    await expect
      .poll(async () => sign * ((await offset()) - start))
      .toBeGreaterThan(1);
    await expect(strip.getByRole("button", { name: /Pause|Play/ })).toHaveCount(
      0,
    );
    await strip.locator(".logoloop").focus();
    await expect
      .poll(() => track.evaluate((el) => el.getAnimations()[0]?.playState))
      .toBe("paused");
    await strip.locator(".logoloop").blur();
    await expect
      .poll(() => track.evaluate((el) => el.getAnimations()[0]?.playState))
      .toBe("running");
  }
});
