import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

function watchRequests(page: Page) {
  const sent: { method: string; url: string; body: string }[] = [];
  page.on("request", (req) => {
    if (req.method() !== "GET")
      sent.push({
        method: req.method(),
        url: req.url(),
        body: req.postData() ?? "",
      });
  });
  return sent;
}

test("LEAD-01 asks an expert about a stay with sealed test details", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const sent = watchRequests(page);
  await page.getByRole("tab", { name: "Hotels" }).click();
  await page
    .getByRole("combobox", { name: "Where to", exact: true })
    .fill("Himachal");
  await page.getByRole("option", { name: /Manali/ }).click();
  await page.getByRole("button", { name: "Review stay" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Ask an expert" }).click();
  await expect(
    dialog.getByRole("heading", { name: "Ask an expert" }),
  ).toBeVisible();
  await expect(dialog).toContainText("Manali · 3 nights from");
  await expect(dialog).toContainText("Preview only: use test details");
  const name = dialog.getByLabel("Name");
  await expect(name).toBeFocused();

  await dialog.getByRole("button", { name: "Send enquiry" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription("Add your name.");
  await expect(
    dialog.getByRole("textbox", { name: "Email" }),
  ).toHaveAccessibleDescription("Add an email address or a phone number.");
  await expect(dialog.getByRole("checkbox")).toHaveAccessibleDescription(
    "Tick the box so we can reply to you.",
  );
  await audit(page);

  await dialog.getByRole("button", { name: "Back" }).click();
  await expect(
    dialog.getByRole("button", { name: "Ask an expert" }),
  ).toBeFocused();
  await dialog.getByRole("button", { name: "Ask an expert" }).click();

  const trap = dialog.locator(".enquiry-trap input");
  await expect(trap).toHaveAttribute("tabindex", "-1");
  await expect(dialog.locator(".enquiry-trap")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await dialog.getByLabel("Name").fill("Asha Test");
  await dialog
    .getByRole("textbox", { name: "Email" })
    .fill("asha@example.test");
  await dialog
    .getByLabel("Anything else? (optional)")
    .fill("Quiet room please");
  await expect(dialog).toContainText("17/1,000");
  await dialog.getByRole("checkbox").check();
  // The API ignores forms completed in under three seconds.
  await page.waitForTimeout(3200);
  await dialog.getByRole("button", { name: "Send enquiry" }).click();
  await expect(dialog.getByText("Enquiry received")).toBeVisible();
  await expect(dialog.locator("#enquiry-done")).toBeFocused();
  await expect(dialog).toContainText("deleted after 180 days");
  await audit(page);

  expect(sent).toHaveLength(1);
  expect(new URL(sent[0]!.url).origin).toBe(new URL(page.url()).origin);
  expect(sent[0]!.url).not.toContain("asha");
  expect(sent[0]!.body).toContain("asha@example.test");
  expect(new URL(page.url()).search).toBe("");

  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Review stay" })).toBeFocused();
  expect(errors).toEqual([]);
});

test("LEAD-01 bus enquiry by phone fits a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  const sent = watchRequests(page);
  await page.getByRole("tab", { name: "Bus" }).click();
  await page
    .getByRole("combobox", { name: "From", exact: true })
    .fill("Jaipur");
  await page.getByRole("option", { name: /Jaipur/ }).click();
  await page.getByRole("combobox", { name: "To", exact: true }).fill("Udaipur");
  await page.getByRole("option", { name: /Udaipur/ }).click();
  await page.getByRole("button", { name: "Review journey" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Ask an expert" }).click();
  await expect(dialog).toContainText("Jaipur to Udaipur");

  await dialog.getByLabel("Name").fill("Ravi Test");
  await dialog.getByRole("textbox", { name: "Phone" }).fill("call me");
  await dialog.getByRole("radio", { name: "Phone" }).check();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "Send enquiry" }).click();
  await expect(dialog.getByRole("textbox", { name: "Phone" })).toBeFocused();
  await expect(
    dialog.getByRole("textbox", { name: "Phone" }),
  ).toHaveAccessibleDescription(
    "Use digits for the phone number, like +91 98765 43210.",
  );
  await dialog.getByRole("textbox", { name: "Phone" }).fill("+91 98765 43210");
  await expect(
    dialog.getByRole("textbox", { name: "Phone" }),
  ).toHaveAccessibleDescription("With country code, like +91 98765 43210");
  for (const target of await dialog.getByRole("button").all()) {
    const box = await target.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await audit(page);
  await page.waitForTimeout(3200);
  await dialog.getByRole("button", { name: "Send enquiry" }).click();
  await expect(dialog.getByText("Enquiry received")).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0]!.url).not.toContain("98765");
});

test("LEAD-01 flight summary offers an expert without sending anything", async ({
  page,
}) => {
  await page.goto("/");
  const sent = watchRequests(page);
  await page.getByRole("button", { name: "Review trip" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Ask an expert" }).click();
  await expect(dialog).toContainText("New Delhi to Bali and back");
  await expect(dialog).toContainText("1 adult · Economy");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Review trip" })).toBeFocused();
  await page.getByRole("button", { name: "Review trip" }).click();
  await expect(
    dialog.getByRole("heading", { name: "Review your trip" }),
  ).toBeVisible();
  expect(sent).toEqual([]);
});
