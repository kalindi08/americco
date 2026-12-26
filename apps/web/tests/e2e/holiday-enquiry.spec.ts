import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((item) => item.id)).toEqual([]);
}

async function fillContact(page: Page) {
  const form = page.getByRole("form", { name: "Holiday enquiry" });
  await form
    .getByRole("button", { name: "Continue to contact details" })
    .click();
  await form.getByLabel("Full name").fill("Asha Test");
  await form.getByRole("textbox", { name: "Email" }).fill("asha@example.test");
  await form.getByRole("checkbox").check();
}

test("LEAD-01 contact page collects a local holiday enquiry", async ({
  page,
}) => {
  await page.goto("/contact?destination=israel");
  await expect(
    page.getByRole("heading", { name: "Contact", exact: true, level: 1 }),
  ).toBeVisible();
  const form = page.getByRole("form", { name: "Holiday enquiry" });
  await expect(form).toBeVisible();
  await fillContact(page);
  await audit(page);
  await page.waitForTimeout(3200);
  await form
    .getByRole("button", { name: "Request personalized quote" })
    .click();
  await expect(page.getByText("Enquiry received")).toBeVisible();
  await expect(page.getByText(/Reference /)).toBeVisible();
  await expect(page).not.toHaveURL(/asha/);
});

test("LEAD-01 customize page keeps the holiday form after a country is chosen", async ({
  page,
}) => {
  await page.goto("/customize?destination=india");
  await expect(
    page.getByRole("heading", { name: "Customize your holiday" }),
  ).toBeVisible();
  await expect(
    page.getByRole("form", { name: "Holiday enquiry" }),
  ).toBeVisible();
  await audit(page);
});

test("LEAD-01 holiday quote carries the package slug into the local form", async ({
  page,
}) => {
  await page.goto("/holidays/temples-and-terraces-of-bali");
  await page
    .getByRole("complementary", { name: "Price and booking" })
    .getByRole("link", { name: "Request a quote" })
    .click();
  await expect(page).toHaveURL(
    /\/contact\?destination=indonesia&package=temples-and-terraces-of-bali$/,
  );
  await expect(
    page.getByRole("form", { name: "Holiday enquiry" }),
  ).toBeVisible();
});

test("LEAD-01 holiday enquiry shows validation before sending", async ({
  page,
}) => {
  await page.goto("/contact?destination=israel");
  const form = page.getByRole("form", { name: "Holiday enquiry" });
  await form
    .getByRole("button", { name: "Continue to contact details" })
    .click();
  await form
    .getByRole("button", { name: "Request personalized quote" })
    .click();
  await expect(form.getByText("Add your name.")).toBeVisible();
  await expect(page.getByText("Enquiry received")).toHaveCount(0);
});

test("LEAD-01 trip preferences persist when moving between steps", async ({
  page,
}) => {
  await page.goto("/contact?destination=israel");
  const form = page.getByRole("form", { name: "Holiday enquiry" });
  const city = form.getByLabel("Departure city");
  await city.click();
  await city.pressSequentially("Delhi");
  await form
    .getByRole("button", { name: "Continue to contact details" })
    .click();
  await form.getByRole("button", { name: "Back to trip preferences" }).click();
  await expect(form.getByLabel("Departure city")).toHaveValue("Delhi");
});
