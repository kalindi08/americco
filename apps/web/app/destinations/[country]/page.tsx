import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MapPin } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { PlaceCards } from "@/features/destinations/cards";
import { QuoteInvite } from "@/features/destinations/quote";
import { Gallery } from "@/features/destinations/gallery";
import { PlaceHero, type Crumb } from "@/features/destinations/hero";
import {
  Airports,
  Facts,
  Faqs,
  Guides,
  Itineraries,
  Offices,
  Sources,
  Story,
  timeZones,
} from "@/features/destinations/sections";
import {
  JsonLd,
  absolute,
  breadcrumbData,
  placeMetadata,
} from "@/features/destinations/seo";
import { UnavailablePage } from "@/features/destinations/shell";
import { countrySummary } from "@/features/destinations/model";
import { getCountry } from "@/lib/api/destinations";
import "../../home.css";
import "../../catalog.css";
import "../../destinations.css";

type Props = { params: Promise<{ country: string }> };

export async function generateMetadata({ params }: Props) {
  const { country } = await params;
  const result = await getCountry(country);
  if (result.state !== "ok")
    return { title: "Destination | Americco Holidays" };
  const place = result.data;
  return placeMetadata({
    title: place.seo_title ?? place.name,
    description: place.seo_description ?? countrySummary(place),
    path: place.path,
    photo: place.photo,
  });
}

export default async function CountryPage({ params }: Props) {
  await connection();
  const { country: slug } = await params;
  const result = await getCountry(slug);
  if (result.state === "missing") notFound();
  if (result.state !== "ok")
    return (
      <UnavailablePage
        title="Destinations"
        retry={`/destinations/${slug}`}
        bare
      />
    );
  const place = result.data;
  const group = place.region ?? place.continent;
  const summary = countrySummary(place);
  const trail: Crumb[] = [
    { name: "Destinations", path: "/destinations" },
    { name: group.name, path: group.path },
  ];
  const side =
    place.airports.length > 0 ||
    place.offices.length > 0 ||
    !!place.facts.capital;
  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "TouristDestination",
            name: place.name,
            description: summary,
            url: absolute(place.path),
            containedInPlace: { "@type": "Place", name: group.name },
          },
          breadcrumbData([...trail, { name: place.name, path: place.path }]),
        ]}
      />
      <PlaceHero
        trail={trail}
        title={place.name}
        summary={summary}
        review={place.review}
        photo={place.photo}
        gallery={place.gallery}
        meta={
          <ul className="detail-meta">
            <li>
              <MapPin size={16} aria-hidden="true" />
              {[place.facts.capital, group.name].filter(Boolean).join(" · ")}
            </li>
            {place.facts.currencies.length > 0 && (
              <li>{place.facts.currencies.join(", ")}</li>
            )}
            {place.facts.languages.length > 0 && (
              <li>{place.facts.languages.slice(0, 3).join(", ")}</li>
            )}
          </ul>
        }
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className={side ? "detail-layout" : undefined}>
          <div>
            <Story text={place.introduction} />
            <Guides guides={place.guides} />
            {place.cities.length > 0 && (
              <section className="detail-section" aria-labelledby="cities">
                <h2 id="cities">Cities and areas</h2>
                <PlaceCards list={place.cities} />
              </section>
            )}
            {place.attractions.length > 0 && (
              <section className="detail-section" aria-labelledby="attractions">
                <h2 id="attractions">Places to see</h2>
                <PlaceCards list={place.attractions} />
              </section>
            )}
            <Itineraries list={place.itineraries} />
            {place.packages.length > 0 ? (
              <section className="detail-section" aria-labelledby="holidays">
                <h2 id="holidays">Holidays in {place.name}</h2>
                <PackageCards list={place.packages} />
                {place.packages.some((item) => item.indication) && (
                  <Link
                    className="text-action"
                    href={"/holidays?country=" + place.slug}
                  >
                    All holidays in {place.name}
                  </Link>
                )}
              </section>
            ) : (
              <QuoteInvite place={place.name} destination={place.slug} />
            )}
            {place.gallery.some((item) => item.role === "gallery") && (
              <section className="detail-section" aria-labelledby="photos">
                <h2 id="photos">Photos</h2>
                <Gallery place={place.name} photos={place.gallery} />
              </section>
            )}
            <Faqs list={place.faqs} />
            <Sources list={place.sources} />
          </div>
          {side && (
            <aside
              className="place-side"
              aria-label={`${place.name} essentials`}
            >
              <Facts
                rows={[
                  ["Capital", place.facts.capital],
                  ["Region", group.name],
                  ["Currency", place.facts.currencies.join(", ")],
                  ["Languages", place.facts.languages.join(", ")],
                  ["Time zones", timeZones(place.facts.time_zones)],
                ]}
              />
              <Airports list={place.airports} />
              <Offices list={place.offices} country={place.name} />
            </aside>
          )}
        </div>
        {place.related.length > 0 && (
          <section className="home-section" aria-labelledby="related">
            <div className="section-heading">
              <h2 id="related">More in {group.name}</h2>
            </div>
            <PlaceCards list={place.related} />
          </section>
        )}
      </div>
    </>
  );
}
