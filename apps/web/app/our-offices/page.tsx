import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { Unavailable } from "@/features/catalog/states";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import { listOffices } from "@/lib/api/destinations";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Our offices",
  description:
    "FastMyTrip, the booking partner of Americco Holidays, has branches in India, the United States, the United Kingdom, Singapore and Kenya.",
  path: "/our-offices",
});

export default async function Offices() {
  await connection();
  const result = await listOffices();
  return (
    <Shell skip="Skip to offices">
      <div className="page-band">
        <div className="container-page">
          <h1>Our offices</h1>
          <p className="lede">
            Americco Holidays helps you plan. Booking and payment will be
            handled by FastMyTrip, which has branches in these countries.
          </p>
        </div>
      </div>
      <section
        id="details"
        tabIndex={-1}
        className="container-page catalog-body"
        aria-labelledby="offices-title"
      >
        <h2 id="offices-title" className="sr-only">
          FastMyTrip branches
        </h2>
        {result.state === "ok" && result.data.length > 0 ? (
          <>
            <ol className="office-list">
              {result.data.map((office) => (
                <li key={office.iso2 + (office.city ?? "")}>
                  <span className="office-code">{office.iso2}</span>
                  <div>
                    <h3>{office.name ?? office.country}</h3>
                    <p>
                      FastMyTrip branch
                      {office.city ? ` · ${office.city}` : ""}
                      {office.name ? ` · ${office.country}` : ""}
                    </p>
                    {office.contact_verified_at ? (
                      <address className="office-contact">
                        {office.address && <span>{office.address}</span>}
                        {office.phone && (
                          <a
                            href={`tel:${office.phone.replace(/[^\d+]/g, "")}`}
                          >
                            {office.phone}
                          </a>
                        )}
                        {office.email && (
                          <a href={`mailto:${office.email}`}>{office.email}</a>
                        )}
                        {office.hours && <span>{office.hours}</span>}
                      </address>
                    ) : (
                      <p className="office-pending">
                        Address and contact details to be confirmed
                      </p>
                    )}
                  </div>
                  {office.path && (
                    <Link
                      href={office.path}
                      prefetch={false}
                      className="text-action"
                    >
                      About {office.country}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ol>
            <p className="results-note office-scope">
              These are the only countries with a FastMyTrip branch. The
              destinations on this site are places to travel to, not office
              locations.
            </p>
          </>
        ) : result.state === "ok" ? (
          <div className="catalog-notice">
            <p>No office details have been published yet</p>
          </div>
        ) : (
          <Unavailable retry="/our-offices" />
        )}
      </section>
    </Shell>
  );
}
