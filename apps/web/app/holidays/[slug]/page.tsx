import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, CalendarDays, Compass, MapPin } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { ItineraryTimeline } from "@/features/catalog/itinerary-timeline";
import { MobileQuoteCta } from "@/features/catalog/mobile-quote-cta";
import {
  durationLabel,
  formatDate,
  formatPrice,
  readFilters,
  styleNames,
} from "@/features/catalog/model";
import { PackageGallery } from "@/features/catalog/package-gallery";
import { SectionNav } from "@/features/catalog/section-nav";
import { Unavailable } from "@/features/catalog/states";
import { HolidayEnquiryForm } from "@/features/enquiry/holiday-form";
import { Photo } from "@/features/home/photography";
import { getPackage, listPackages } from "@/lib/api/catalog";
import { listHolidayCountries } from "@/lib/api/destinations";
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
  const [cover] = trip.photos;
  const others = await listPackages(readFilters({}), 8);
  const related =
    others.state === "ok"
      ? others.data.items
          .filter((item) => item.slug !== trip.slug)
          .sort((a, b) => {
            const country = trip.destination.country;
            return (
              Number(b.destination.country === country) -
              Number(a.destination.country === country)
            );
          })
          .slice(0, 6)
      : [];
  const terms = trip.inclusions.length || trip.exclusions.length;
  const countrySlug = trip.destination.path.split("/")[2] ?? "";
  const countries = await listHolidayCountries();
  const places =
    countries.state === "ok"
      ? countries.data.items.map((item) => ({
          value: item.slug,
          label: item.name,
        }))
      : countrySlug
        ? [{ value: countrySlug, label: trip.destination.country }]
        : [];
  const enquiries = process.env.ENQUIRIES === "enabled";
  const quote = countrySlug
    ? `/contact?destination=${countrySlug}&package=${trip.slug}`
    : `/contact?package=${trip.slug}`;
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "itinerary", label: "Itinerary" },
    { id: "inclusions", label: "Inclusions" },
    { id: "travel", label: "Travel notes" },
    { id: "questions", label: "Questions" },
  ];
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
                <li>{trip.title}</li>
              </ol>
            </nav>
            <h1>{trip.title}</h1>
            <ul className="detail-meta">
              <li>
                <CalendarDays size={16} /> {durationLabel(trip.duration_days)}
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
            {trip.stops.length > 0 && (
              <p className="detail-route">
                {trip.stops
                  .filter((stop, index) => stop !== trip.stops[index - 1])
                  .join(" · ")}
              </p>
            )}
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
          {trip.photos.length > 0 && (
            <section
              className="detail-section detail-gallery"
              aria-labelledby="gallery"
            >
              <h2 id="gallery">Photographs</h2>
              <PackageGallery
                title={trip.title}
                photos={trip.photos}
                priority
                sizes="(max-width: 1023px) 100vw, 42rem"
              />
            </section>
          )}
          <SectionNav items={sections} />
          <p className="detail-mobile-inline">
            <a href="#enquiry" className="quote-primary">
              Request a quote
            </a>
          </p>
          <section className="detail-section" aria-labelledby="overview">
            <h2 id="overview">Overview</h2>
            <p>{trip.overview}</p>
          </section>
          <section className="detail-section" aria-labelledby="itinerary">
            <h2 id="itinerary">Day-by-day itinerary</h2>
            <ItineraryTimeline days={trip.itinerary} />
          </section>
          <section className="detail-section" aria-labelledby="inclusions">
            <h2 id="inclusions">Inclusions and exclusions</h2>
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
          </section>
          <section className="detail-section" aria-labelledby="travel">
            <h2 id="travel">Travel and cancellation</h2>
            <p>
              This preview does not confirm availability, collect payment or
              reserve a holiday. Booking and payment stay with FastMyTrip once
              an authorized integration exists. Cancellation wording published
              by the owner is on the{" "}
              <Link href="/terms" prefetch={false}>
                terms page
              </Link>
              .
            </p>
          </section>
          <section className="detail-section" aria-labelledby="questions">
            <h2 id="questions">Questions</h2>
            <div className="detail-faq">
              <details>
                <summary>Does a quote request book this holiday?</summary>
                <p>
                  No. A request stores an enquiry in this preview. Nothing is
                  reserved and no payment is taken.
                </p>
              </details>
              <details>
                <summary>Why is there no starting price?</summary>
                <p>
                  {trip.price
                    ? `A verified starting price is shown as ${formatPrice(trip.price)}, valid until ${formatDate(trip.price.valid_until)}.`
                    : "This itinerary has no verified starting price, so the page asks for a quote instead of inventing a fare."}
                </p>
              </details>
              <details>
                <summary>Are hotels or vehicles listed?</summary>
                <p>
                  Only confirmed package facts are shown. Hotel category and
                  vehicle availability are not published for this itinerary.
                </p>
              </details>
            </div>
          </section>
        </div>
        <aside
          className="detail-card"
          aria-label="Price and booking"
          id="enquiry"
        >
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
                {trip.source === "research"
                  ? "Price on request"
                  : "Prices aren’t available in this preview"}
              </p>
            )}
          </div>
          <hr />
          <div className="detail-actions">
            <p className="text-muted-foreground">
              Booking and payment are disabled in this preview
            </p>
            <Link href={quote} prefetch={false} className="quote-primary">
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
          {enquiries ? (
            <>
              <hr />
              <HolidayEnquiryForm
                kind="package"
                destination={countrySlug}
                packageSlug={trip.slug}
                packageTitle={trip.title}
                places={places}
              />
            </>
          ) : null}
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
          <PackageCards
            list={related}
            layout="carousel"
            label="More holidays"
          />
        </section>
      )}
      <MobileQuoteCta />
    </>
  );
}
