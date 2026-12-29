import {
  ArrowUpRight,
  BookOpen,
  MapPinned,
  Mails,
  MessagesSquare,
  BadgeCheck,
  CreditCard,
} from "lucide-react";
import { localCatalogue } from "@/lib/api/local-catalogue";
import { memberships } from "@/features/footer/preview";
import { paymentCategories } from "@/features/payments/methods";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentStaff, logoutStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import { Button } from "@/components/ui/button";
import "../home.css";
import "../catalog.css";
import "../staff/staff.css";

export const metadata = {
  title: "Staff admin | Americco Holidays",
  robots: { index: false, follow: false },
};

const reviews = [
  ["packages", "Review packages", BookOpen],
  ["destinations", "Review destinations", MapPinned],
  ["enquiries", "Review enquiries", MessagesSquare],
  ["newsletter", "Review newsletter", Mails],
  ["affiliations", "Review affiliations", BadgeCheck],
  ["payments", "Review payment methods", CreditCard],
] as const;

export default async function AdminHome() {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  const catalogue = await localCatalogue();
  return (
    <Shell skip="Skip to staff admin">
      <div className="page-band">
        <div className="container-page">
          <h1>Staff admin</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="review-account">
          <p>
            Signed in as {staff.email} ({staff.role})
          </p>
          <form action={logoutStaff}>
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
        {catalogue && (
          <section aria-labelledby="review-scope" className="review-scope">
            <h2 id="review-scope">Catalogue and services</h2>
            <p>
              {process.env.AMERICCO_CATALOGUE === "approved"
                ? "The public catalogue includes three Americco group tours. Prices are confirmed by quote. Open Review enquiries for customer requests."
                : "The local catalogue is available for review."}
            </p>
            <dl>
              <div>
                <dt>Holiday catalogue</dt>
                <dd>
                  {catalogue.rows.length} research trips and{" "}
                  {Object.keys(catalogue.samples).length} samples with
                  indicative prices in INR per person.
                </dd>
              </div>
              <div>
                <dt>Membership names</dt>
                <dd>
                  {memberships.map((item) => item.name).join(", ")}. Use plain
                  text until logo rights are confirmed.
                </dd>
              </div>
              <div>
                <dt>Payment categories</dt>
                <dd>
                  {paymentCategories.map((item) => item.name).join(", ")}.
                  Availability depends on the provider.
                </dd>
              </div>
            </dl>
          </section>
        )}
        <nav className="review-links" aria-label="Staff reviews">
          {reviews.map(([path, label, Icon]) => (
            <Link key={path} href={"/admin/" + path} prefetch={false}>
              <Icon size={21} aria-hidden="true" />
              {label}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <p>
          Review drafts before publishing. Enquiry contact details stay masked
          until a sales role reveals them.
        </p>
      </div>
    </Shell>
  );
}
