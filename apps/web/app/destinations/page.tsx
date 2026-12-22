import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { DestinationCards } from "@/features/catalog/cards";
import { plural } from "@/features/catalog/model";
import { PageHeader } from "@/features/catalog/page-header";
import { Unavailable } from "@/features/catalog/states";
import { SiteFooter } from "@/features/home/footer";
import { listDestinations } from "@/lib/api/catalog";
import "../home.css";
import "../catalog.css";

export const metadata = {
  title: "Destinations | Americco Holidays — Design preview",
  description:
    "Browse sample destinations and their holiday itineraries. No live prices or bookings.",
};

export default async function Destinations() {
  await connection();
  const result = await listDestinations();
  const samples =
    result.state === "ok" &&
    result.data.items.some((place) => place.source === "sample");
  return (
    <div className="homepage catalog-page">
      <a className="skip-link" href="#results">
        Skip to destinations
      </a>
      <PageHeader current="/destinations" />
      <main>
        <div className="page-band">
          <div className="container-page">
            <h1>Destinations</h1>
            <p className="lede">
              Places to plan around, from island coves to alpine valleys
            </p>
          </div>
        </div>
        <section
          id="results"
          tabIndex={-1}
          className="container-page catalog-body"
          aria-labelledby="results-title"
        >
          {result.state === "ok" ? (
            <>
              <div className="results-head">
                <h2 id="results-title">
                  {plural(
                    result.data.total,
                    samples ? "sample destination" : "destination",
                  )}
                </h2>
              </div>
              {samples && (
                <p className="results-note">
                  Sample destinations for this preview. No live prices or
                  availability.
                </p>
              )}
              <DestinationCards list={result.data.items} />
            </>
          ) : (
            <>
              <h2 id="results-title" className="sr-only">
                Destinations
              </h2>
              <Unavailable retry="/destinations" />
            </>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
