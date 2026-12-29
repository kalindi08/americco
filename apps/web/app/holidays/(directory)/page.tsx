import { Pager } from "@/features/catalog/pager";
import Link from "next/link";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { HolidayFilters } from "@/features/catalog/filters";
import {
  filterQuery,
  plural,
  readFilters,
  type Filters,
} from "@/features/catalog/model";
import { Unavailable } from "@/features/catalog/states";
import "../../directory.css";
import { listPackages } from "@/lib/api/catalog";
import { listHolidayCountries } from "@/lib/api/destinations";
import "../../home.css";
import "../../catalog.css";

export const metadata = {
  title: "Holiday packages | Americco Holidays — Design preview",
  description:
    "Explore holiday routes by destination, travel style and duration. Compare itineraries and request a quote for your dates.",
};

function href(filters: Filters) {
  const query = filterQuery(filters);
  return query.size ? `/holidays?${query}` : "/holidays";
}

export default async function Holidays({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const requested = readFilters(await searchParams);
  const places = await listHolidayCountries();
  const destinations: [string, string][] =
    places.state === "ok"
      ? places.data.items.map((place) => [place.slug, place.name])
      : [];
  const known =
    places.state !== "ok" ||
    destinations.some(([slug]) => slug === requested.country);
  const filters = known ? requested : { ...requested, country: "" };
  const result = await listPackages(filters);
  const filtered = !!(
    filters.q ||
    filters.country ||
    filters.style ||
    filters.length
  );
  return (
    <>
      <div className="container-page catalog-body browse-page">
        <header className="browse-heading">
          <h1>Holiday packages</h1>
          <p>
            {result.state === "ok" &&
            result.data.items.some((item) => item.groupTour)
              ? "Explore Americco group tours and other itineraries. Request a quote to confirm your dates and price."
              : result.state === "ok" &&
                  result.data.items.some((item) => item.indication)
                ? "Compare itineraries and indicative prices. Request a quote for your dates."
                : "Sample holidays have no live prices."}
          </p>
        </header>
        <HolidayFilters
          key={filterQuery(filters).toString()}
          value={filters}
          destinations={destinations}
        />
        <section
          id="results"
          tabIndex={-1}
          className="catalog-results"
          aria-labelledby="results-title"
        >
          {result.state === "ok" ? (
            <>
              <div className="results-head">
                <h2 id="results-title" aria-live="polite">
                  {plural(
                    result.data.total,
                    result.data.items.length > 0 &&
                      result.data.items.every((i) => i.source === "sample")
                      ? "sample holiday"
                      : "holiday",
                  )}
                </h2>
                {filtered && result.data.items.length > 0 && (
                  <Link
                    href="/holidays"
                    prefetch={false}
                    className="text-action"
                  >
                    Clear filters
                  </Link>
                )}
              </div>
              {result.data.items.some((i) => i.source === "sample") && (
                <p className="results-note">
                  Sample itineraries for this preview. No live prices or
                  availability.
                </p>
              )}
              {result.data.items.length ? (
                <PackageCards list={result.data.items} />
              ) : !filtered ? (
                <div className="catalog-notice">
                  <p>
                    Holiday packages are being reviewed and will appear here
                    once published.
                  </p>
                  <Link
                    href="/customize"
                    prefetch={false}
                    className="text-action"
                  >
                    Customize a holiday
                  </Link>
                </div>
              ) : (
                <div className="catalog-notice">
                  <p>No holidays match these filters</p>
                  <Link
                    href="/holidays"
                    prefetch={false}
                    className="text-action"
                  >
                    Clear filters
                  </Link>
                  <Link
                    href={
                      filters.country
                        ? `/customize?destination=${filters.country}`
                        : "/customize"
                    }
                    prefetch={false}
                    className="text-action"
                  >
                    Request a quote
                  </Link>
                </div>
              )}
              <Pager
                page={filters.page}
                total={result.data.total}
                limit={result.data.limit}
                href={(page) => href({ ...filters, page })}
              />
            </>
          ) : (
            <>
              <h2 id="results-title" className="sr-only">
                Results
              </h2>
              <Unavailable retry={href(filters)} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
