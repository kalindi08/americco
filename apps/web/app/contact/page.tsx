import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { HolidayEnquiryForm } from "@/features/enquiry/holiday-form";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import { Photo } from "@/features/home/photography";
import { getPackage } from "@/lib/api/catalog";
import { listHolidayCountries, listOffices } from "@/lib/api/destinations";
import { CountryFlag } from "@/features/offices/flag";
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
  const params = await searchParams;
  const requested = params.destination;
  const destination =
    typeof requested === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(requested)
      ? requested
      : "";
  const requestedPackage = params.package;
  const packageSlug =
    typeof requestedPackage === "string" &&
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(requestedPackage) &&
    requestedPackage.length <= 64
      ? requestedPackage
      : "";
  const destinationName = destination
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const [offices, countries, selected] = await Promise.all([
    listOffices(),
    listHolidayCountries(),
    packageSlug ? getPackage(packageSlug) : Promise.resolve(null),
  ]);
  const packageTitle =
    selected && selected.state === "ok" ? selected.data.title : "";
  const places =
    countries.state === "ok"
      ? countries.data.items.map((item) => ({
          value: item.slug,
          label: item.name,
        }))
      : [];
  if (destination && !places.some((item) => item.value === destination))
    places.unshift({ value: destination, label: destinationName });
  const enquiries = process.env.ENQUIRIES === "enabled";
  return (
    <Shell current="/contact" skip="Skip to contact">
      <div className="page-band enquiry-band">
        <div className="container-page">
          <h1>Contact</h1>
          <p className="lede">
            Ask about a destination, request a holiday quote or find a
            FastMyTrip branch.
          </p>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="enquiry-stage">
          <div className="enquiry-photo">
            <Photo
              name="switzerland"
              priority
              sizes="(max-width: 1023px) 100vw, 42vw"
            />
            <div className="enquiry-photo-copy">
              <p>
                Share your dates, your starting point and the places you want to
                see.
              </p>
            </div>
          </div>
          <section className="enquiry-panel" aria-labelledby="planning">
            <h2 id="planning">Plan or request a quote</h2>
            <p>
              {destination
                ? `You asked about ${destinationName}.`
                : "Start with the places you have in mind."}{" "}
              {enquiries
                ? process.env.APP_ENV === "production"
                  ? "Our team can reply by email or phone. Submitting this form does not book a trip."
                  : "No one will contact you in this preview."
                : "Enquiries are switched off on this preview, so this page does not collect contact details."}
            </p>
            {enquiries && process.env.APP_ENV === "production" && (
              <details>
                <summary>How we use your enquiry</summary>
                <p>
                  Americco Holidays stores your trip preferences and contact
                  details so authorised staff can respond. We encrypt your
                  contact details and notes. Enquiry records expire after 180
                  days. The deletion job runs hourly, and older copies can
                  remain in rotating backups for up to 14 more days. For
                  corrections or early deletion, email{" "}
                  <a href="mailto:kalindi@americcoholidays.com">
                    kalindi@americcoholidays.com
                  </a>{" "}
                  with your reference.
                </p>
              </details>
            )}
            {enquiries && (
              <HolidayEnquiryForm
                kind={packageSlug ? "package" : "holiday"}
                destination={destination}
                packageSlug={packageSlug}
                packageTitle={packageTitle}
                packagePhoto={
                  selected?.state === "ok"
                    ? selected.data.photo?.key
                    : undefined
                }
                places={places}
              />
            )}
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
        <section className="enquiry-aside" aria-labelledby="channels">
          <h2 id="channels">Contact and branch information</h2>
          <p>
            Use the form above to plan a trip. For branch information, choose a
            country below.
          </p>
          <Link href="/our-offices" prefetch={false} className="text-action">
            Open global presence <ArrowRight size={18} />
          </Link>
          <h2 id="branches">Branch countries</h2>
          <p className="results-note">
            The branches listed here belong to FastMyTrip.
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
                      <CountryFlag iso2={office.iso2} />
                      {office.country}
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </Shell>
  );
}
