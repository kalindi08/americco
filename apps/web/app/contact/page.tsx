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
    <Shell skip="Skip to contact">
      <div className="page-band enquiry-band">
        <div className="container-page">
          <h1>Contact</h1>
          <p className="lede">
            Ask about a destination, request a quote, or open a FastMyTrip
            branch page. Street addresses, phone numbers and business hours stay
            unpublished until they are verified.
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
                Planning stays on this site. Booking and payment stay with
                FastMyTrip.
              </p>
            </div>
          </div>
          <section className="enquiry-panel" aria-labelledby="planning">
            <h2 id="planning">Plan or request a quote</h2>
            <p>
              {destination
                ? `You asked about ${destinationName}.`
                : "Choose a destination, then request a quote or customize a holiday."}{" "}
              {enquiries
                ? "Local test holiday enquiries can be sent from this page. Use fictional details only."
                : "Enquiries are switched off on this preview, so this page does not collect contact details."}
            </p>
            {enquiries && (
              <HolidayEnquiryForm
                kind={packageSlug ? "package" : "holiday"}
                destination={destination}
                packageSlug={packageSlug}
                packageTitle={packageTitle}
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
          <h2 id="channels">How to reach planning</h2>
          <p>
            The form on this page is the published contact channel for this
            preview. Branch country pages belong to FastMyTrip. They are not
            Americco office addresses.
          </p>
          <Link href="/our-offices" prefetch={false} className="text-action">
            Open global presence <ArrowRight size={18} />
          </Link>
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
