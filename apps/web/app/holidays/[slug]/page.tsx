import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, CalendarDays, Compass, MapPin } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import {
  formatDate,
  formatPrice,
  readFilters,
  styleNames,
} from "@/features/catalog/model";
import { Unavailable } from "@/features/catalog/states";
import { Photo } from "@/features/home/photography";
import { getPackage, listPackages } from "@/lib/api/catalog";
import "../../home.css";
import "../../catalog.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const result = await getPackage((await params).slug);
  if (result.state !== "ok") return { title: "Holiday | Americco Holidays" };
  return {
    title: `${result.data.title} | Americco Holidays — Design preview`,
    description: result.data.overview.slice(0, 155),
  };
}

export default async function Holiday({ params }: Props) {
  await connection();
  const { slug } = await params;
  const result = await getPackage(slug);
  if (result.state === "missing") notFound();
  if (result.state === "unavailable")
    return (
      <>
        <div className="page-band">
          <div className="container-page">
            <h1>Holiday packages</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <Unavailable retry={`/holidays/${slug}`} />
        </div>
      </>
    );
  const trip = result.data;
  const [cover, ...more] = trip.photos;
  const others = await listPackages(readFilters({}), 4);
  const related =
    others.state === "ok"
      ? others.data.items.filter((item) => item.slug !== trip.slug).slice(0, 3)
      : [];
  const terms = trip.inclusions.length || trip.exclusions.length;
  const countrySlug = trip.destination.path.split("/")[2] ?? "";
  return (
    <>
      {cover ? (
        <div className="company-hero place-hero">
          <div className="company-hero-photo">
            <Photo name={cover.key} priority sizes="100vw" />
          </div>
          <div className="container-page company-hero-copy">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/holidays" prefetch={false}>
                    Holiday packages
                  </Link>
                </li>
                <li>
                  <Link href={trip.destination.path} prefetch={false}>
                    {trip.destination.name}
                  </Link>
                </li>
              </ol>
            </nav>
            <h1>{trip.title}</h1>
            <ul className="detail-meta">
              <li>
                <CalendarDays size={16} /> {trip.duration_days} days
              </li>
              <li>
                <Compass size={16} /> {styleNames[trip.style]}
              </li>
              <li>
                <MapPin size={16} />{" "}
                {trip.destination.name === trip.destination.country
                  ? trip.destination.name
                  : `${trip.destination.name}, ${trip.destination.country}`}
              </li>
            </ul>
            {trip.source === "sample" && (
              <p className="sample-note">
                Sample itinerary · No live prices or availability
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="page-band">
          <div className="container-page">
            <h1>{trip.title}</h1>
          </div>
        </div>
      )}
      <div
        id="details"
        tabIndex={-1}
        className="container-page catalog-body detail-layout"
      >
        <div>
          <section className="detail-section" aria-labelledby="overview">
            <h2 id="overview">Overview</h2>
            <p>{trip.overview}</p>
          </section>
          <section className="detail-section" aria-labelledby="route">
            <h2 id="route">Day-by-day itinerary</h2>
            <ol className="route-stops itinerary-days">
              {trip.itinerary.map((stop, index) => (
                <li key={stop.day}>
                  <details open={index === 0 ? true : undefined}>
                    <summary>
                      <span className="route-day">Day {stop.day}</span>
                      <b>{stop.title}</b>
                    </summary>
                    {stop.description && <p>{stop.description}</p>}
                  </details>
                </li>
              ))}
            </ol>
          </section>
          {more.length > 0 && (
            <section className="detail-section" aria-labelledby="photos">
              <h2 id="photos">Photos</h2>
              <div className="photo-strip">
                {more.map((photo) => (
                  <div key={photo.key} className="card-photo">
                    <Photo name={photo.key} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="detail-card" aria-label="Price and booking">
          <div>
            <h2>Price</h2>
            {trip.price ? (
              <>
                <p className="detail-price">From {formatPrice(trip.price)}</p>
                <p className="text-muted-foreground">
                  Valid until {formatDate(trip.price.valid_until)} · Checked{" "}
                  {formatDate(trip.price.verified_at)}
                </p>
              </>
            ) : (
              <p className="detail-price-missing">
                Prices aren’t available in this preview
              </p>
            )}
          </div>
          <hr />
          <div>
            <h2>What’s included</h2>
            {terms ? (
              <dl className="detail-terms">
                {trip.inclusions.length > 0 && (
                  <>
                    <dt>Included</dt>
                    {trip.inclusions.map((item) => (
                      <dd key={item}>{item}</dd>
                    ))}
                  </>
                )}
                {trip.exclusions.length > 0 && (
                  <>
                    <dt>Not included</dt>
                    {trip.exclusions.map((item) => (
                      <dd key={item}>{item}</dd>
                    ))}
                  </>
                )}
              </dl>
            ) : (
              <p>Inclusions and terms are confirmed before booking</p>
            )}
          </div>
          <hr />
          <div className="detail-actions">
            <p className="text-muted-foreground">
              Booking and payment are disabled in this preview
            </p>
            <Link
              href={
                countrySlug ? `/contact?destination=${countrySlug}` : "/contact"
              }
              prefetch={false}
              className="quote-primary"
            >
              Request a quote <ArrowRight size={18} />
            </Link>
            <Link
              href={
                countrySlug
                  ? `/customize?destination=${countrySlug}`
                  : "/customize"
              }
              prefetch={false}
              className="text-action"
            >
              Customize this holiday <ArrowRight size={18} />
            </Link>
            <Link href="/flights" prefetch={false} className="detail-action">
              Search sample flights <ArrowRight size={18} />
            </Link>
            <Link
              href={trip.destination.path}
              prefetch={false}
              className="text-action"
            >
              More about {trip.destination.name}
            </Link>
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section
          className="container-page home-section catalog-related"
          aria-labelledby="related"
        >
          <div className="section-heading">
            <h2 id="related">More holidays</h2>
            <Link href="/holidays" prefetch={false} className="text-action">
              View all <ArrowRight size={18} />
            </Link>
          </div>
          <PackageCards list={related} />
        </section>
      )}
    </>
  );
}
