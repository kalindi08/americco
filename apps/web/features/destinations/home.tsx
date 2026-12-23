import { cache } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  listCategories,
  listContinents,
  listCountries,
  listFeatured,
  listOffices,
} from "@/lib/api/destinations";
import { ideas } from "@/features/home/ideas";
import { PlaceCards } from "./cards";
import { readDirectory, type Card, type FeaturedCountry } from "./model";

const samplePaths = new Set(
  ideas.map((idea) => `/destinations/${idea.placeSlug}`),
);

function sentence(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function picturedCountry(item: Card): FeaturedCountry | null {
  if (item.kind !== "country" || !item.photo || samplePaths.has(item.path))
    return null;
  return {
    name: item.name,
    path: item.path,
    context: item.context,
    photo: item.photo.key,
    review: item.review,
  };
}

const loadHomepageCatalogue = cache(async () => {
  const [featured, countries] = await Promise.all([
    listFeatured(),
    listCountries(readDirectory({})),
  ]);
  return { featured, countries };
});

// Extra pictured countries for Featured destinations. Sample journey paths stay out.
export const loadFeaturedCountries = cache(
  async (): Promise<FeaturedCountry[]> => {
    const { featured, countries } = await loadHomepageCatalogue();
    const featuredItems = featured.state === "ok" ? featured.data : [];
    const countryItems = countries.state === "ok" ? countries.data.items : [];
    const seen = new Set<string>();
    const list: FeaturedCountry[] = [];
    for (const item of [...featuredItems, ...countryItems]) {
      const country = picturedCountry(item);
      if (!country || seen.has(country.path)) continue;
      seen.add(country.path);
      list.push(country);
      if (list.length >= 12) break;
    }
    return list;
  },
);

async function picturedHomepagePlaces() {
  const { featured, countries } = await loadHomepageCatalogue();
  const all = featured.state === "ok" ? featured.data : [];
  const pictured = all.filter((item) => item.photo);
  const picturedCountries =
    countries.state === "ok"
      ? countries.data.items.filter((item) => item.photo)
      : [];
  const seen = new Set<string>();
  const picturedPlaces: Card[] = [];
  for (const item of [...pictured, ...picturedCountries]) {
    if (!item.photo || seen.has(item.path)) continue;
    seen.add(item.path);
    picturedPlaces.push(item);
    if (picturedPlaces.length >= 18) break;
  }
  return { all, picturedPlaces };
}

// Each part hides itself when its data is missing, so the homepage never shows a broken block.
export async function DestinationSections() {
  const [continents, categories, offices, pictured] = await Promise.all([
    listContinents(),
    listCategories(),
    listOffices(),
    picturedHomepagePlaces(),
  ]);
  const groups =
    continents.state === "ok"
      ? continents.data.filter((item) => item.count > 0)
      : [];
  const interests =
    categories.state === "ok"
      ? categories.data.filter((item) => item.count > 0)
      : [];
  const all = pictured.all;
  const picturedPlaces = pictured.picturedPlaces;
  const picks = picturedPlaces.length >= 3 ? picturedPlaces : all.slice(0, 6);
  const branches = offices.state === "ok" ? offices.data : [];
  const names = Object.fromEntries(
    interests.map((item) => [item.slug, item.name]),
  );
  return (
    <>
      {(groups.length > 0 || picks.length > 0) && (
        <section className="home-section world" aria-labelledby="world">
          <div className="container-page">
            <div className="section-heading">
              <h2 id="world">Where to next</h2>
              <Link
                href="/destinations"
                prefetch={false}
                className="text-action"
              >
                All destinations
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            {(groups.length > 0 || interests.length > 0) && (
              <nav className="world-browse" aria-label="Browse destinations">
                {groups.length > 0 && (
                  <div>
                    <h3>By continent</h3>
                    <ul>
                      {groups.map((item) => (
                        <li key={item.slug}>
                          <Link href={item.path} prefetch={false}>
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {interests.length > 0 && (
                  <div>
                    <h3>By interest</h3>
                    <ul>
                      {interests.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={`/destinations?interest=${item.slug}`}
                            prefetch={false}
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </nav>
            )}
            {picks.length > 0 && <PlaceCards list={picks} names={names} />}
            {picks.some((item) => item.review) && (
              <p className="world-note">
                Destination pages are drafts for review. Facts have not been
                checked by an editor yet.
              </p>
            )}
          </div>
        </section>
      )}
      {branches.length > 0 && (
        <section className="presence" aria-labelledby="presence">
          <div className="container-page presence-inner">
            <h2 id="presence">Our global presence</h2>
            <div>
              <p>
                Americco Holidays plans trips to destinations around the world.
                Booking and payment will be handled by FastMyTrip, which has
                branches in{" "}
                {sentence([...new Set(branches.map((item) => item.country))])}.
              </p>
              <Link
                href="/our-offices"
                prefetch={false}
                className="text-action"
              >
                Branch countries
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
