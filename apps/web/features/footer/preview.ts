import type { BrandLogoItem } from "../marquee/brand-logo-marquee";
import { affiliationFixtures } from "../marquee/fixtures";
import { paymentFixtures } from "../payments/fixtures";
import type { PaymentMethod } from "../payments/methods";
import type { PublicAffiliation } from "./recognition";

export function previewSamplesAllowed() {
  if (typeof document !== "undefined") {
    const env = document.documentElement.dataset.appEnv;
    if (env) return env !== "production";
  }
  return process.env.APP_ENV !== "production";
}

/** Use verified public marks when they exist; otherwise show labelled samples. */
export function footerAffiliationItems(
  items: PublicAffiliation[],
): Array<PublicAffiliation | BrandLogoItem> {
  if (items.length) return items;
  return previewSamplesAllowed() ? affiliationFixtures : [];
}

export function footerPaymentItems(
  items: PaymentMethod[],
): Array<PaymentMethod | BrandLogoItem> {
  if (items.length) return items;
  return previewSamplesAllowed() ? paymentFixtures : [];
}

export function usingSampleAffiliations(items: PublicAffiliation[]) {
  return items.length === 0 && previewSamplesAllowed();
}

export function usingSamplePayments(items: PaymentMethod[]) {
  return items.length === 0 && previewSamplesAllowed();
}
