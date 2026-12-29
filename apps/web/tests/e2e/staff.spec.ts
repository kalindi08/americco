import { createHmac } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const local = path.join(process.cwd(), "../../.local");

function secretFile(name: string) {
  return readFileSync(path.join(local, name), "utf8").trim();
}

function base32(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of secret.replace(/=+$/g, "").toUpperCase()) {
    const value = alphabet.indexOf(char);
    if (value < 0) throw new Error("Invalid authenticator secret");
    bits += value.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let index = 0; index + 8 <= bits.length; index += 8)
    bytes.push(Number.parseInt(bits.slice(index, index + 8), 2));
  return Buffer.from(bytes);
}

function totp(secret: string, now = Date.now()) {
  const counter = Math.floor(now / 1000 / 30);
  const message = Buffer.alloc(8);
  message.writeUInt32BE(counter, 4);
  const hmac = createHmac("sha1", base32(secret)).update(message).digest();
  const offset = hmac[hmac.length - 1]! & 0x0f;
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return String(code).padStart(6, "0");
}

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((item) => item.id)).toEqual([]);
}

async function signIn(page: Page) {
  await page.goto("/staff/login");
  await page.getByLabel("Email").fill("editor@americco.local");
  await page
    .getByLabel("Password", { exact: true })
    .fill(secretFile("staff_bootstrap"));
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Authenticator code")).toBeVisible();
  const enroll = page.locator(".staff-secret");
  if (await enroll.isVisible()) {
    const secret = (await enroll.textContent())?.trim() ?? "";
    writeFileSync(path.join(local, "staff_totp"), secret, {
      encoding: "ascii",
    });
    await page.getByLabel("Authenticator code").fill(totp(secret));
  } else {
    await page
      .getByLabel("Authenticator code")
      .fill(totp(secretFile("staff_totp")));
  }
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("AUTH-01 staff pages deny anonymous visitors", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/staff\/login$/);
  await page.goto("/admin/packages");
  await expect(page).toHaveURL(/\/staff\/login$/);
  await page.goto("/admin/destinations");
  await expect(page).toHaveURL(/\/staff\/login$/);
  await page.goto("/admin/destinations/cambodia/siem-reap");
  await expect(page).toHaveURL(/\/staff\/login$/);
  await page.goto("/staff/login");
  await expect(
    page.getByRole("heading", { name: "Staff sign in" }),
  ).toBeVisible();
  await audit(page);
});

test("AUTH-01 rejects a wrong staff password", async ({ page }) => {
  await page.goto("/staff/login");
  await page.getByLabel("Email").fill("editor@americco.local");
  await page
    .getByLabel("Password", { exact: true })
    .fill("definitely-not-the-password");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".staff-error")).toContainText("not accepted");
});

test.describe("staff session", () => {
  test.describe.configure({ mode: "serial" });
  const state = path.join(local, "staff-state.json");

  test("CMS-01 editor can review a research draft that stays unpublished", async ({
    page,
  }) => {
    await signIn(page);
    await page.context().storageState({ path: state });
    await page.getByRole("link", { name: "Review packages" }).click();
    await expect(
      page.getByRole("heading", { name: "Package review" }),
    ).toBeVisible();
    await page.getByLabel("Status").selectOption("draft");
    await page.getByLabel("Category").selectOption("israel");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("link", { name: /Jerusalem/ })).toBeVisible();
    await page.getByRole("link", { name: /Jerusalem/ }).click();
    await expect(
      page.getByRole("heading", { name: /Jerusalem/ }),
    ).toBeVisible();
    await expect(page.getByText("Price remains on request")).toBeVisible();
    await audit(page);
    await page.getByRole("button", { name: "Save draft changes" }).click();
    await expect(page.getByText("Package changes saved")).toBeVisible();
    const publicDraft = await page.request.get(
      "/holidays/jerusalem-old-city-draft",
    );
    expect(publicDraft.status()).toBe(404);
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.getByText("Status: published")).toBeVisible();
    const published = await page.request.get(
      "/holidays/jerusalem-old-city-draft",
    );
    expect(published.status()).toBe(200);
    expect(await published.text()).toContain("Price on request");
    await page.getByRole("button", { name: "Unpublish" }).click();
    await expect(page.getByText("Status: draft")).toBeVisible();
    expect(
      (await page.request.get("/holidays/jerusalem-old-city-draft")).status(),
    ).toBe(404);
  });

  test("CMS-01 editor can review a destination that stays in review", async ({
    browser,
  }) => {
    const context = await browser.newContext({ storageState: state });
    const page = await context.newPage();
    await page.goto("/admin/destinations");
    await expect(
      page.getByRole("heading", { name: "Destination review" }),
    ).toBeVisible();
    await page.getByLabel("Search").fill("Israel");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("link", { name: "Israel" })).toBeVisible();
    await page.getByRole("link", { name: "Israel" }).click();
    await expect(page.getByRole("heading", { name: "Israel" })).toBeVisible();
    await expect(page.getByText("ISO facts stay read-only")).toBeVisible();
    await audit(page);
    await page.getByRole("button", { name: "Save draft changes" }).click();
    await expect(page.getByText("Destination changes saved")).toBeVisible();
    await expect(page.getByText("Status: review")).toBeVisible();
    const publicCountry = await page.request.get("/destinations/israel");
    expect(publicCountry.status()).toBe(200);
    expect(await publicCountry.text()).toMatch(/Draft for review|draft/i);
    await context.close();
  });

  test("CMS-01 editor can review a city and attraction that stay in review", async ({
    browser,
  }) => {
    const context = await browser.newContext({ storageState: state });
    const page = await context.newPage();
    await page.goto("/admin/destinations/cambodia");
    await expect(page.getByRole("heading", { name: "Cambodia" })).toBeVisible();
    await page.getByRole("link", { name: "Siem Reap" }).click();
    await expect(
      page.getByRole("heading", { name: "Siem Reap" }),
    ).toBeVisible();
    await expect(
      page.getByText("City sources are not recorded yet"),
    ).toBeVisible();
    await audit(page);
    await page.getByRole("button", { name: "Save draft changes" }).click();
    await expect(page.getByText("City changes saved")).toBeVisible();
    await expect(page.getByText("Status: review")).toBeVisible();
    await page.getByRole("link", { name: "Angkor Wat" }).click();
    await expect(
      page.getByRole("heading", { name: "Angkor Wat" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Save draft changes" }).click();
    await expect(page.getByText("Attraction changes saved")).toBeVisible();
    await expect(page.getByText("Status: review")).toBeVisible();
    expect(
      (await page.request.get("/destinations/cambodia/siem-reap")).status(),
    ).toBe(200);
    expect(
      (
        await page.request.get("/destinations/cambodia/siem-reap/angkor-wat")
      ).status(),
    ).toBe(200);
    await context.close();
  });

  test("LEAD-02 staff enquiry queue keeps contact details masked", async ({
    browser,
  }) => {
    const context = await browser.newContext({ storageState: state });
    const page = await context.newPage();
    await page.goto("/admin/enquiries");
    await expect(
      page.getByRole("heading", { name: "Enquiry review" }),
    ).toBeVisible();
    await expect(page.getByText("stay masked")).toBeVisible();
    await expect(page.getByText("asha@example.test")).toHaveCount(0);
    await audit(page);
    await context.close();
  });
});
