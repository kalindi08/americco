import { PhotoCredits } from "@/features/catalog/photo-credits";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { CalendarDays, Compass, MapPin } from "lucide-react";
import { ItineraryTimeline } from "@/features/catalog/itinerary-timeline";
import { durationLabel, styleNames } from "@/features/catalog/model";
import { PackageGallery } from "@/features/catalog/package-gallery";
import { currentStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import { isPhotograph, Photo, photoAlt } from "@/features/home/photography";
import { staffApi } from "@/lib/api/staff";
import "../../../../home.css";
import "../../../../catalog.css";
import "../../../../staff/staff.css";

export const metadata = {
  title: "Private package preview | Americco Holidays",
  robots: { index: false, follow: false },
};

type Day = {
  day: number;
  title: string;
  description: string | null;
  location?: string | null;
  activities?: string[];
  optional_activities?: string[];
  meals?: string | null;
  accommodation?: string | null;
};

type Trip = {
  slug: string;
  title: string;
  status: string;
  source: string;
  duration_days: number;
  style: keyof typeof styleNames;
  overview: string;
  itinerary: Day[];
  inclusions: string[];
  exclusions: string[];
  photos: string[];
  country: string | null;
  short_description?: string | null;
  route?: string | null;
  highlights?: string[];
  faqs?: { question: string; answer: string }[];
};

export default async function AdminPackagePreview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor"].includes(staff.role))
    return (
      <Shell skip="Skip to package preview">
        <div className="page-band">
          <div className="container-page">
            <h1 id="details" tabIndex={-1}>
              Preview unavailable
            </h1>
          </div>
        </div>
      </Shell>
    );
  const { slug } = await params;
  const result = await staffApi(`/api/v1/admin/packages/${slug}`);
  if (result.status === 404) notFound();
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return (
      <Shell skip="Skip to package preview">
        <div className="page-band">
          <div className="container-page">
            <h1 id="details" tabIndex={-1}>
              Preview unavailable
            </h1>
          </div>
        </div>
      </Shell>
    );
  const trip = result.data as Trip;
  const photos = trip.photos.filter(isPhotograph).map((key) => ({
    key,
    alt: photoAlt(key),
  }));
  const [cover] = photos;
  const notice = (
    <p className="sample-note" role="status">
      Private staff preview.{" "}
      {trip.status === "draft" ? "Unpublished draft." : ""}
    </p>
  );
  return (
    <Shell skip="Skip to package preview">
      {cover ? (
        <div className="company-hero place-hero staff-preview">
          <div className="company-hero-photo">
            <Photo name={cover.key} priority sizes="100vw" />
          </div>
          <div className="container-page company-hero-copy">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/admin/packages" prefetch={false}>
                    Package review
                  </Link>
                </li>
                <li>
                  <Link href={`/admin/packages/${slug}`} prefetch={false}>
                    Edit
                  </Link>
                </li>
                <li aria-current="page">Preview</li>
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
                {trip.country
                  ?.replaceAll("-", " ")
                  .replace(/\b\w/g, (letter) => letter.toUpperCase()) ??
                  "Place to confirm"}
              </li>
            </ul>
            {trip.route ? <p className="detail-route">{trip.route}</p> : null}
            {notice}
          </div>
        </div>
      ) : (
        <div className="page-band">
          <div className="container-page">
            <h1>{trip.title}</h1>
            {notice}
          </div>
        </div>
      )}
      <div
        id="details"
        tabIndex={-1}
        className="container-page catalog-body detail-layout"
      >
        <div>
          {photos.length > 0 && (
            <section className="detail-section detail-gallery">
              <h2>Photographs</h2>
              {trip.source === "research" && (
                <p>
                  Check each photo against the itinerary before publishing. Some
                  show the wider region.
                </p>
              )}
              <PackageGallery title={trip.title} photos={photos} priority />
              <PhotoCredits photos={photos} />
            </section>
          )}
          <section className="detail-section">
            <h2>Overview</h2>
            {trip.short_description ? <p>{trip.short_description}</p> : null}
            <p>{trip.overview}</p>
            {trip.highlights && trip.highlights.length > 0 ? (
              <ul>
                {trip.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
          <section className="detail-section">
            <h2>Day-by-day itinerary</h2>
            <ItineraryTimeline days={trip.itinerary} />
          </section>
          <section className="detail-section">
            <h2>Inclusions and exclusions</h2>
            <dl className="detail-terms">
              <dt>Included</dt>
              {trip.inclusions.map((item) => (
                <dd key={item}>{item}</dd>
              ))}
              <dt>Not included</dt>
              {trip.exclusions.map((item) => (
                <dd key={item}>{item}</dd>
              ))}
            </dl>
          </section>
        </div>
        <aside className="detail-card" aria-label="Price and booking">
          <h2>Price</h2>
          <p className="detail-price-missing">Price on request</p>
          <p className="text-muted-foreground">
            Status {trip.status}. Confirm pricing and availability before
            publication.
          </p>
        </aside>
      </div>
    </Shell>
  );
}
