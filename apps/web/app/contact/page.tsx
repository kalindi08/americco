import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import { listOffices } from "@/lib/api/destinations";
import { officeSlug } from "@/features/offices/paths";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Contact",
  description:
    "Contact Americco Holidays about destination planning. Office addresses stay unpublished until verified.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const requested = (await searchParams).destination;
  const destination =
    typeof requested === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(requested)
      ? requested
      : "";
  const destinationName = destination
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const offices = await listOffices();
  const enquiries = process.env.ENQUIRIES === "enabled";
  return (
    <Shell skip="Skip to contact">
      <CompanyHero
        title="Contact"
        lede="Plan a trip, request a quote, or open a FastMyTrip branch page. Street addresses and phone numbers are not published yet."
        photo="switzerland"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="contact-layout">
          <section className="detail-section" aria-labelledby="branches">
            <h2 id="branches">Branch countries</h2>
            <p className="results-note">
              These are FastMyTrip branches, not Americco office claims.
            </p>
            {offices.state === "ok" && (
              <ul className="region-pick">
                {offices.data.map((office) => {
                  const slug = officeSlug(office.path);
                  return (
                    <li key={office.iso2}>
                      <Link
                        href={slug ? `/our-offices/${slug}` : "/our-offices"}
                        prefetch={false}
                      >
                        {office.country}
                        <ArrowRight size={18} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <section className="detail-section" aria-labelledby="planning">
            <h2 id="planning">Plan or request a quote</h2>
            <p>
              {destination
                ? `You asked about ${destinationName}.`
                : "Choose a destination, then request a quote or customize a holiday."}{" "}
              {enquiries
                ? "Local test enquiries can be sent from a flight, hotel or bus review. Holiday quote storage is not a separate approved form yet."
                : "Enquiries are switched off on this preview, so this page does not collect contact details."}
            </p>
            <div className="quote-actions">
              <Link
                href={
                  destination
                    ? `/customize?destination=${destination}`
                    : "/customize"
                }
                prefetch={false}
                className="quote-primary"
              >
                Customize a holiday <ArrowRight size={18} />
              </Link>
              <Link href="/" prefetch={false} className="text-action">
                Open the trip planner <ArrowRight size={18} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </Shell>
  );
}
