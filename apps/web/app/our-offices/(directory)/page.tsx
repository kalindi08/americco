import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { Unavailable } from "@/features/catalog/states";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { isPhotograph, Photo } from "@/features/home/photography";
import { OfficeMap } from "@/features/offices/map";
import { officeSlug } from "@/features/offices/paths";
import { listOffices } from "@/lib/api/destinations";
import "../../home.css";
import "../../catalog.css";
import "../../destinations.css";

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
    <>
      <CompanyHero
        title="Our offices"
        lede="Americco Holidays helps you plan. Booking and payment will be handled by FastMyTrip, which has branches in these countries."
        photo="united-kingdom"
      />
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
            <OfficeMap />
            <ol className="branch-grid office-cards">
              {result.data.map((office) => {
                const slug = officeSlug(office.path);
                const photo = slug && isPhotograph(slug) ? slug : null;
                return (
                  <li key={office.iso2 + (office.city ?? "")}>
                    <Link
                      href={slug ? `/our-offices/${slug}` : "/our-offices"}
                      prefetch={false}
                      className="branch-card"
                    >
                      {photo && (
                        <span className="branch-photo">
                          <Photo name={photo} lazy decorative />
                        </span>
                      )}
                      <span className="branch-copy">
                        <span>{office.name ?? office.country}</span>
                        <span>
                          Explore office
                          <ArrowRight size={16} aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                    <p className="office-pending">
                      {office.contact_verified_at
                        ? "Verified contact details are listed on the office page."
                        : "Address and contact details to be confirmed"}
                    </p>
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
                );
              })}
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
    </>
  );
}
