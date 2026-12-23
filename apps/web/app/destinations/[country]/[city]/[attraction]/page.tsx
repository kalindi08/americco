import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Compass, ExternalLink, MapPin } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PlaceCards } from "@/features/destinations/cards";
import { Gallery } from "@/features/destinations/gallery";
import { PlaceHero, type Crumb } from "@/features/destinations/hero";
import { checkedOn } from "@/features/destinations/model";
import { QuoteInvite } from "@/features/destinations/quote";
import {
  Faqs,
  Guides,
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
import { getAttraction } from "@/lib/api/destinations";
import "../../../../home.css";
import "../../../../catalog.css";
import "../../../../destinations.css";

type Props = {
  params: Promise<{ country: string; city: string; attraction: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { country, city, attraction } = await params;
  const result = await getAttraction(country, city, attraction);
  if (result.state !== "ok")
    return { title: "Destination | Americco Holidays" };
  const place = result.data;
  return placeMetadata({
    title: place.seo_title ?? `${place.name}, ${place.city.name}`,
    description: place.seo_description ?? place.summary,
    path: place.path,
    photo: place.photo,
  });
}

export default async function AttractionPage({ params }: Props) {
  await connection();
  const { country, city, attraction } = await params;
  const result = await getAttraction(country, city, attraction);
  if (result.state === "missing") notFound();
  if (result.state !== "ok")
    return (
      <UnavailablePage
        title="Destinations"
        retry={`/destinations/${country}/${city}/${attraction}`}
        bare
      />
    );
  const place = result.data;
  const trail: Crumb[] = [
    { name: "Destinations", path: "/destinations" },
    { name: place.country.name, path: place.country.path },
    { name: place.city.name, path: place.city.path },
  ];
  const side = !!(place.official_url || place.visitor);
  const empty =
    !place.introduction &&
    !place.guides.length &&
    !place.gallery.length &&
    !place.faqs.length &&
    !place.sources.length;
  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "TouristAttraction",
            name: place.name,
            description: place.summary,
            url: absolute(place.path),
            ...(place.official_url ? { sameAs: place.official_url } : {}),
            containedInPlace: {
              "@type": "City",
              name: place.city.name,
              url: absolute(place.city.path),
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
              {place.city.name}, {place.country.name}
            </li>
            {place.categories.length > 0 && (
              <li>
                <Compass size={16} aria-hidden="true" />
                {place.categories.map((item) => item.name).join(" · ")}
              </li>
            )}
          </ul>
        }
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className={side ? "detail-layout" : undefined}>
          <div>
            {empty && <NoGuide name={place.name} back={place.city} />}
            <Story text={place.introduction} />
            <Guides guides={place.guides} />
            {place.gallery.some((item) => item.role === "gallery") && (
              <section className="detail-section" aria-labelledby="photos">
                <h2 id="photos">Photos</h2>
                <Gallery place={place.name} photos={place.gallery} />
              </section>
            )}
            <QuoteInvite place={place.name} destination={place.country.slug} />
            <Faqs list={place.faqs} />
            <Sources list={place.sources} />
          </div>
          {side && (
            <aside className="place-side" aria-label="Visiting">
              <section aria-labelledby="visiting">
                <h2 id="visiting">Visiting</h2>
                {place.visitor && (
                  <dl className="detail-terms">
                    {place.visitor.opening_hours && (
                      <div>
                        <dt>Opening hours</dt>
                        <dd>{place.visitor.opening_hours}</dd>
                      </div>
                    )}
                    {place.visitor.entry_fees && (
                      <div>
                        <dt>Entry fees</dt>
                        <dd>{place.visitor.entry_fees}</dd>
                      </div>
                    )}
                  </dl>
                )}
                {place.visitor && (
                  <p className="side-note">
                    Checked {checkedOn(place.visitor.verified_at)}. Hours and
                    fees change, so confirm on the official site.
                  </p>
                )}
                {place.official_url && (
                  <a
                    href={place.official_url}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="text-action"
                  >
                    Official website
                    <ExternalLink size={16} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </section>
            </aside>
          )}
        </div>
        {place.nearby.length > 0 && (
          <section className="home-section" aria-labelledby="related">
            <div className="section-heading">
              <h2 id="related">Also in {place.city.name}</h2>
            </div>
            <PlaceCards list={place.nearby} />
          </section>
        )}
      </div>
    </>
  );
}
