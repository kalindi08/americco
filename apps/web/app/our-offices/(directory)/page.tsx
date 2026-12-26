import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { Unavailable } from "@/features/catalog/states";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { OfficeExplorer } from "@/features/offices/explorer";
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
        <div className="results-head">
          <h2 id="offices-title">Global presence</h2>
        </div>
        <p className="results-note">
          Choose a branch country on the list or the map. Street addresses stay
          unpublished until they are verified.
        </p>
        {result.state === "ok" && result.data.length > 0 ? (
          <>
            <OfficeExplorer offices={result.data} />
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
