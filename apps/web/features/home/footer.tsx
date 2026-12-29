import { connection } from "next/server";
import { loadFooterNav } from "../footer/load";
import { fallbackFooterNav } from "../footer/nav";
import { FooterView } from "../footer/view";
import { listPublicAffiliations } from "@/lib/api/affiliations";
import { listPublicPaymentMethods } from "../payments/methods";

export async function SiteFooter({
  fallback = false,
}: {
  home?: boolean;
  fallback?: boolean;
}) {
  if (!fallback) await connection();
  const nav = fallback ? fallbackFooterNav() : await loadFooterNav();
  const affiliations = fallback ? [] : await listPublicAffiliations();
  const payments = fallback ? [] : listPublicPaymentMethods();
  return (
    <FooterView
      nav={nav}
      newsletter={
        process.env.APP_ENV !== "production" &&
        process.env.ENQUIRIES === "enabled"
      }
      affiliations={affiliations}
      payments={payments}
    />
  );
}
