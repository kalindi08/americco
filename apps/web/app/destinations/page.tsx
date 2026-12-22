import Link from "next/link";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { plural } from "@/features/catalog/model";
import { Unavailable } from "@/features/catalog/states";
import { PlaceCards } from "@/features/destinations/cards";
import { DirectoryFilters } from "@/features/destinations/filters";
import {
  directoryHref,
  directoryQuery,
  readDirectory,
  type Directory,
} from "@/features/destinations/model";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import {
  listCategories,
  listContinents,
  listCountries,
} from "@/lib/api/destinations";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Destinations",
  description:
    "Explore countries and cities by continent, region and interest. Planning preview: no live prices or bookings.",
  path: "/destinations",
});

export default async function Destinations({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const requested = readDirectory(await searchParams);
  const [continents, categories] = await Promise.all([
    listContinents(),
    listCategories(),
  ]);
  const groups = continents.state === "ok" ? continents.data : [];
  const interests = categories.state === "ok" ? categories.data : [];
  const filters: Directory = {
    ...requested,
    continent: groups.some((item) => item.slug === requested.continent)
      ? requested.continent
      : "",
    region: groups.some((item) =>
      item.regions.some((region) => region.slug === requested.region),
    )
      ? requested.region
      : "",
    interest: interests.some((item) => item.slug === requested.interest)
      ? requested.interest
      : "",
  };
  const result = await listCountries(filters);
  const names = Object.fromEntries(
    interests.map((item) => [item.slug, item.name]),
  );
  const filtered = !!(
    filters.q ||
    filters.continent ||
    filters.region ||
    filters.interest
  );
  return (
    <Shell skip="Skip to destinations">
      <div className="page-band with-panel">
        <div className="container-page">
          <h1>Destinations</h1>
          <p className="lede">
            Countries and cities to plan around, by region and interest
          </p>
        </div>
      </div>
      <div className="container-page catalog-body raised">
        <DirectoryFilters
          key={directoryQuery(filters).toString()}
          value={filters}
          continents={groups
            .filter((item) => item.count > 0)
            .map((item) => [item.slug, item.name])}
          regions={groups.flatMap((group) =>
            group.regions
              .filter((region) => region.count > 0)
              .map((region) => ({
                slug: region.slug,
                name: region.name,
                continent: group.slug,
              })),
          )}
          interests={interests
            .filter((item) => item.count > 0)
            .map((item) => [item.slug, item.name])}
        />
        <section
          id="details"
          tabIndex={-1}
          className="catalog-results"
          aria-labelledby="results-title"
        >
          {result.state === "ok" ? (
            <>
              <div className="results-head">
                <h2 id="results-title" aria-live="polite">
                  {plural(result.data.total, "destination")}
                </h2>
                {filtered && result.data.items.length > 0 && (
                  <Link
                    href="/destinations"
                    prefetch={false}
                    className="text-action"
                  >
                    Clear filters
                  </Link>
                )}
              </div>
              {result.data.items.some((item) => item.review) && (
                <p className="results-note">
                  Drafts for review. Facts have not been checked by an editor
                  yet.
                </p>
              )}
              {result.data.items.length ? (
                <PlaceCards list={result.data.items} names={names} />
              ) : !filtered ? (
                <div className="catalog-notice">
                  <p>
                    Destination guides are being reviewed and will appear here
                    once published.
                  </p>
                </div>
              ) : (
                <div className="catalog-notice">
                  <p>No destinations match these filters</p>
                  <Link
                    href="/destinations"
                    prefetch={false}
                    className="text-action"
                  >
                    Clear filters
                  </Link>
                </div>
              )}
              {result.data.total > result.data.limit && (
                <nav className="pager" aria-label="Pages">
                  {filters.page > 1 && (
                    <Link
                      prefetch={false}
                      className="text-action"
                      href={directoryHref({
                        ...filters,
                        page: filters.page - 1,
                      })}
                    >
                      Previous page
                    </Link>
                  )}
                  {result.data.offset + result.data.limit <
                    result.data.total && (
                    <Link
                      prefetch={false}
                      className="text-action"
                      href={directoryHref({
                        ...filters,
                        page: filters.page + 1,
                      })}
                    >
                      Next page
                    </Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <>
              <h2 id="results-title" className="sr-only">
                Destinations
              </h2>
              <Unavailable retry={directoryHref(filters)} />
            </>
          )}
        </section>
        {groups.some((group) => group.count > 0) && (
          <section
            className="home-section region-index"
            aria-labelledby="regions"
          >
            <div className="section-heading">
              <h2 id="regions">Browse by region</h2>
            </div>
            <ul>
              {groups
                .filter((group) => group.count > 0)
                .map((group) => (
                  <li key={group.slug}>
                    <Link href={group.path} prefetch={false}>
                      {group.name}
                      <span>{group.count}</span>
                    </Link>
                    {group.regions.some((region) => region.count > 0) && (
                      <ul>
                        {group.regions
                          .filter((region) => region.count > 0)
                          .map((region) => (
                            <li key={region.slug}>
                              <Link href={region.path} prefetch={false}>
                                {region.name}
                                <span>{region.count}</span>
                              </Link>
                            </li>
                          ))}
                      </ul>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        )}
      </div>
    </Shell>
  );
}
