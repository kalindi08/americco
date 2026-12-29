import { continentPhotos } from "./continent-photos";
import { cache } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Gem,
  Heart,
  Landmark,
  Mountain,
  PawPrint,
  Umbrella,
} from "lucide-react";
import {
  listCategories,
  listContinents,
  listCountries,
  listFeatured,
  listOffices,
} from "@/lib/api/destinations";
import { ideas } from "@/features/home/ideas";
import { isPhotograph, Photo } from "@/features/home/photography";
import { CountryFlag } from "@/features/offices/flag";
import { OfficeMap } from "@/features/offices/map";
import { officeSlug } from "@/features/offices/paths";
import { readDirectory, type Card, type FeaturedCountry } from "./model";

const samplePaths = new Set(
  ideas.map((idea) => `/destinations/${idea.placeSlug}`),
);

const captions: Record<string, string> = {
  asia: "Mount Fuji, Japan",
  europe: "Mont Saint-Michel, France",
  africa: "Amboseli, Kenya",
  "north-america": "Moraine Lake, Canada",
  "south-america": "Machu Picchu, Peru",
  oceania: "Milford Sound, New Zealand",
};
const interestIcons = {
  beach: Umbrella,
  luxury: Gem,
  adventure: Mountain,
  "culture-heritage": Landmark,
  honeymoon: Heart,
  "safari-wildlife": PawPrint,
} as const;

function picturedCountry(item: Card): FeaturedCountry | null {
  if (item.kind !== "country" || !item.photo || samplePaths.has(item.path))
    return null;
  return {
    name: item.name,
    path: item.path,
    context: item.context,
    summary: item.summary,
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

export async function DestinationSections() {
  const [continents, categories, offices] = await Promise.all([
    listContinents(),
    listCategories(),
    listOffices(),
  ]);
  const groups =
    continents.state === "ok"
      ? continents.data.filter((item) => item.count > 0)
      : [];
  const interests =
    categories.state === "ok"
      ? categories.data.filter((item) => item.count > 0)
      : [];
  for (const [list, order] of [
    [groups, Object.keys(continentPhotos)],
    [interests, Object.keys(interestIcons)],
  ] as const)
    list.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  const branches = offices.state === "ok" ? offices.data : [];
  return (
    <>
      {(groups.length > 0 || interests.length > 0) && (
        <section className="home-section world" aria-labelledby="world">
          <div className="container-page">
            <div className="section-heading">
              <h2 id="world">Where to next?</h2>
              <Link
                href="/destinations"
                prefetch={false}
                className="text-action"
              >
                View all destinations
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            {groups.length > 0 && (
              <nav aria-label="Browse destinations by continent">
                <ul className="continent-grid">
                  {groups.map((item) => {
                    const photo = continentPhotos[item.slug];
                    return (
                      <li key={item.slug}>
                        <Link
                          href={item.path}
                          prefetch={false}
                          className="continent-card"
                        >
                          {photo && isPhotograph(photo) && (
                            <span className="continent-photo">
                              <Photo name={photo} lazy decorative />
                            </span>
                          )}
                          <span className="continent-name">
                            <span>
                              {item.name} <small>{captions[item.slug]}</small>
                            </span>
                            <ArrowUpRight size={20} aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
            {interests.length > 0 && (
              <nav
                className="interest-nav"
                aria-label="Browse destinations by interest"
              >
                <h3>Explore by interest</h3>
                <ul>
                  {interests.map((item) => {
                    const Icon =
                      interestIcons[item.slug as keyof typeof interestIcons] ??
                      ArrowRight;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/destinations?interest=${item.slug}`}
                          prefetch={false}
                          className="interest-card"
                        >
                          <Icon
                            size={34}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>
        </section>
      )}
      {branches.length > 0 && (
        <section className="presence" aria-labelledby="presence">
          <div className="container-page">
            <div className="presence-head">
              <div>
                <p className="presence-kicker">Our global presence</p>
                <h2 id="presence">Global reach, local expertise</h2>
                <p>
                  Americco Holidays plans trips around the world. Booking and
                  payment stay with FastMyTrip, which has branches in India, the
                  United States, the United Kingdom, Singapore and Kenya.
                </p>
              </div>
              <Link
                href="/our-offices"
                prefetch={false}
                className="presence-link"
              >
                Explore offices
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <OfficeMap />
            <ul className="branch-grid">
              {branches.map((office) => {
                const slug = officeSlug(office.path);
                const photo = slug && isPhotograph(slug) ? slug : null;
                return (
                  <li key={office.iso2}>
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
                        <span>
                          <CountryFlag iso2={office.iso2} />
                          {office.country}
                        </span>
                        <span>
                          Explore office
                          <ArrowRight size={16} aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
