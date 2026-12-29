import { Pager } from "@/features/catalog/pager";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { CollectionFilterForm } from "@/features/catalog/collection-filters";
import {
  collectionById,
  collectionHref,
  isCollectionId,
  readCollectionFilters,
} from "@/features/catalog/collections";
import { collectionMetadata } from "@/features/catalog/home-collections";
import { collectionIds, plural } from "@/features/catalog/model";
import { Unavailable } from "@/features/catalog/states";
import { CompanyHero } from "@/features/company/hero";
import { JsonLd, absolute } from "@/features/destinations/seo";
import { listPackages } from "@/lib/api/catalog";
import { listHolidayCountries } from "@/lib/api/destinations";
import "../../home.css";
import "../../catalog.css";
import "../../collections.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return collectionIds.map((collection) => ({ collection }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  if (!isCollectionId(collection)) return {};
  return collectionMetadata(collection);
}

export default async function CollectionListing({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const { collection } = await params;
  if (!isCollectionId(collection)) notFound();
  const copy = collectionById(collection);
  const filters = readCollectionFilters(collection, await searchParams);
  const places = await listHolidayCountries();
  const destinations: [string, string][] =
    places.state === "ok"
      ? places.data.items.map((place) => [place.slug, place.name])
      : [];
  const known =
    places.state !== "ok" ||
    !filters.country ||
    destinations.some(([slug]) => slug === filters.country);
  const query = known ? filters : { ...filters, country: "" };
  const result = await listPackages(query);
  const filtered = !!(
    query.q ||
    query.country ||
    query.style ||
    query.length ||
    query.minPrice ||
    query.maxPrice ||
    query.sort !== "rank"
  );
  return (
    <>
      <CompanyHero
        title={copy.listingTitle}
        lede={copy.short}
        photo={copy.photo}
      />
      <div className="container-page catalog-body" data-collection={collection}>
        <CollectionFilterForm
          key={collectionHref(query)}
          value={query}
          destinations={destinations}
          priced={result.state === "ok" && !!result.data.priced}
        />
        {(query.adults || query.month) && (
          <p className="results-note">
            Trip preferences ·{" "}
            {[
              query.month &&
                new Intl.DateTimeFormat("en-IN", {
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                }).format(new Date(query.month + "-01")),
              query.adults &&
                query.adults + " " + (query.adults === 1 ? "adult" : "adults"),
            ]
              .filter(Boolean)
              .join(" · ")}
            . Dates and group availability require confirmation.
          </p>
        )}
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
                      result.data.items.every(
                        (item) => item.source === "sample",
                      )
                      ? "sample holiday"
                      : "holiday",
                  )}
                </h2>
                {filtered && (
                  <Link
                    href={copy.viewAll}
                    prefetch={false}
                    className="text-action"
                  >
                    Clear filters
                  </Link>
                )}
              </div>
              {result.data.items.some((item) => item.source === "sample") && (
                <p className="results-note">
                  Sample itineraries for this preview. No live prices or
                  availability.
                </p>
              )}
              {result.data.items.length ? (
                <PackageCards list={result.data.items} />
              ) : (
                <div className="recovery-panel">
                  <p>
                    {filtered
                      ? "No packages match these filters"
                      : "No published packages are in this collection yet."}
                  </p>
                  <div className="recovery-actions">
                    <Link
                      href={filtered ? copy.viewAll : copy.enquire}
                      prefetch={false}
                      className="quote-primary"
                    >
                      {filtered ? "Clear filters" : "Customize a trip"}
                    </Link>
                    <Link
                      href="/holidays"
                      prefetch={false}
                      className="text-action"
                    >
                      Browse sample holidays
                    </Link>
                  </div>
                </div>
              )}
              <Pager
                page={query.page}
                total={result.data.total}
                limit={result.data.limit}
                href={(page) => collectionHref({ ...query, page })}
              />
            </>
          ) : (
            <>
              <h2 id="results-title" className="sr-only">
                Results
              </h2>
              <Unavailable retry={collectionHref(query)} />
            </>
          )}
        </section>
      </div>
      <JsonLd
        data={[
          {
            "@type": "CollectionPage",
            name: copy.listingTitle,
            description: copy.short,
            url: absolute(copy.viewAll),
          },
        ]}
      />
    </>
  );
}
