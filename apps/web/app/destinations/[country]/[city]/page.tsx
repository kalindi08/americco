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
  Faqs,
  Guides,
  Itineraries,
  NoGuide,
  Sources,
  Story,
} from "@/features/destinations/sections";
import {
  JsonLd,
  absolute,
  breadcrumbData,
  placeMetadata,
} from "@/features/destinations/seo";
import { UnavailablePage } from "@/features/destinations/shell";
import { getCity } from "@/lib/api/destinations";
import "../../../home.css";
import "../../../catalog.css";
import "../../../destinations.css";

type Props = { params: Promise<{ country: string; city: string }> };

export async function generateMetadata({ params }: Props) {
  const { country, city } = await params;
  const result = await getCity(country, city);
  if (result.state !== "ok")
    return { title: "Destination | Americco Holidays" };
  const place = result.data;
  return placeMetadata({
    title: place.seo_title ?? `${place.name}, ${place.country.name}`,
    description: place.seo_description ?? place.summary,
    path: place.path,
    photo: place.photo,
  });
}

export default async function CityPage({ params }: Props) {
  await connection();
  const { country, city } = await params;
  const result = await getCity(country, city);
  if (result.state === "missing") notFound();
  if (result.state !== "ok")
    return (
      <UnavailablePage
        title="Destinations"
        retry={`/destinations/${country}/${city}`}
        bare
      />
    );
  const place = result.data;
  const trail: Crumb[] = [
    { name: "Destinations", path: "/destinations" },
    { name: place.country.name, path: place.country.path },
  ];
  const empty =
    !place.introduction &&
    !place.guides.length &&
    !place.attractions.length &&
    !place.itineraries.length &&
    !place.packages.length &&
    !place.gallery.length &&
    !place.faqs.length &&
    !place.sources.length;
  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "TouristDestination",
            name: place.name,
            description: place.summary,
            url: absolute(place.path),
            containedInPlace: {
              "@type": "Country",
              name: place.country.name,
              url: absolute(place.country.path),
            },
          },
          breadcrumbData([...trail, { name: place.name, path: place.path }]),
        ]}
      />
      <PlaceHero
        trail={trail}
        title={place.name}
        summary={place.summary}
        review={place.review}
        photo={place.photo}
        gallery={place.gallery}
        meta={
          <ul className="detail-meta">
            <li>
              <MapPin size={16} aria-hidden="true" />
              {place.kind === "area" ? "Area in " : "City in "}
              {place.country.name}
            </li>
          </ul>
        }
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className={place.airports.length ? "detail-layout" : undefined}>
          <div>
            {empty && <NoGuide name={place.name} back={place.country} />}
            <Story text={place.introduction} />
            <Guides guides={place.guides} />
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
              </section>
            ) : (
              <QuoteInvite
                place={place.name}
                destination={place.country.slug}
              />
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
          {place.airports.length > 0 && (
            <aside
              className="place-side"
              aria-label={`Getting to ${place.name}`}
            >
              <Airports list={place.airports} />
            </aside>
          )}
        </div>
        {place.related.length > 0 && (
          <section className="home-section" aria-labelledby="related">
            <div className="section-heading">
              <h2 id="related">More in {place.country.name}</h2>
            </div>
            <PlaceCards list={place.related} />
          </section>
        )}
      </div>
    </>
  );
}
