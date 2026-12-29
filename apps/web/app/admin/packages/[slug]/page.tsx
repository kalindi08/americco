import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { currentStaff } from "@/features/staff/actions";
import { publishPackage, savePackage } from "@/features/staff/package-actions";
import { Shell } from "@/features/destinations/shell";
import { staffApi } from "@/lib/api/staff";
import "../../../home.css";
import "../../../catalog.css";
import "../../../staff/staff.css";

export const metadata = {
  title: "Edit package | Americco Holidays",
  robots: { index: false, follow: false },
};

const categoryLabels = {
  israel: "Israel",
  india: "India",
  international: "International",
  pilgrimage: "Pilgrimage",
} as const;

export default async function AdminPackageEdit({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor"].includes(staff.role))
    return (
      <Shell skip="Skip to package edit">
        <div className="page-band">
          <div className="container-page">
            <h1>Package unavailable</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review packages.</p>
        </div>
      </Shell>
    );
  const { slug } = await params;
  const query = await searchParams;
  const result = await staffApi(`/api/v1/admin/packages/${slug}`);
  if (result.status === 404) notFound();
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return (
      <Shell skip="Skip to package edit">
        <div className="page-band">
          <div className="container-page">
            <h1>Package unavailable</h1>
          </div>
        </div>
      </Shell>
    );
  const trip = result.data as {
    title: string;
    status: string;
    overview: string;
    duration_days: number;
    itinerary: {
      day: number;
      title: string;
      description: string | null;
      location?: string | null;
      activities?: string[];
      optional_activities?: string[];
      meals?: string | null;
      accommodation?: string | null;
    }[];
    source_urls: string[];
    inclusions: string[];
    exclusions: string[];
    photos: string[];
    categories: string[];
    featured: boolean;
    short_description?: string | null;
    route?: string | null;
    start_place?: string | null;
    end_place?: string | null;
    highlights?: string[];
    interests?: string[];
    accommodation?: string | null;
    meals?: string | null;
    transport?: string | null;
    optional_activities?: string[];
    seasonal?: string | null;
    editorial_status?: string;
    commercial_status?: string;
    market_min_minor?: number | null;
    market_max_minor?: number | null;
    market_currency?: string | null;
    market_observations?: {
      source_website: string;
      source_url: string;
      displayed_price_minor: number;
      currency: string;
      basis: string;
      checked_at: string;
      duration_days?: number | null;
      departure?: string | null;
      conditions?: string | null;
      hotel_category?: string | null;
      flights_included?: boolean | null;
      taxes_included?: boolean | null;
      occupancy?: string | null;
      travel_window?: string | null;
    }[];
  };
  const days = Array.from({ length: trip.duration_days }, (_, index) => {
    const day = index + 1;
    return (
      trip.itinerary.find((item) => item.day === day) ?? {
        day,
        title: "",
        description: "",
      }
    );
  });
  async function save(form: FormData) {
    "use server";
    await savePackage(slug, form);
  }
  async function publish() {
    "use server";
    await publishPackage(slug, trip.status !== "published");
  }
  return (
    <Shell skip="Skip to package edit">
      <div className="page-band">
        <div className="container-page">
          <h1>{trip.title}</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Status: {trip.status}. Price remains on request until a verified fare
          is approved.
        </p>
        <p>
          Editorial: {trip.editorial_status ?? "research_draft"}. Commercial:{" "}
          {trip.commercial_status ?? "pricing_pending"}.
          {trip.market_min_minor && trip.market_currency
            ? ` Observed market range starts at ${trip.market_currency} ${(trip.market_min_minor / 100).toFixed(0)}.`
            : trip.market_observations?.length
              ? " See the market references below."
              : " No market observation is stored."}
        </p>
        <p>
          <Link href={`/admin/packages/${slug}/preview`} prefetch={false}>
            Open private preview
          </Link>
        </p>
        {query.saved === "1" && <p role="status">Package changes saved.</p>}
        {query.saved === "0" && (
          <p role="alert">Those package changes were not accepted.</p>
        )}
        {query.publish === "0" && (
          <p role="alert">
            This package cannot be published until the itinerary, destination
            and sources are complete.
          </p>
        )}
        <form className="staff-form staff-form-wide" action={save}>
          <input
            type="hidden"
            name="duration_days"
            value={trip.duration_days}
          />
          <label htmlFor="package-title">Title</label>
          <input
            id="package-title"
            name="title"
            defaultValue={trip.title}
            required
          />
          <label htmlFor="package-short">Short description</label>
          <textarea
            id="package-short"
            name="short_description"
            defaultValue={trip.short_description ?? ""}
            rows={3}
          />
          <label htmlFor="package-overview">Overview</label>
          <textarea
            id="package-overview"
            name="overview"
            defaultValue={trip.overview}
            rows={6}
            required
          />
          <label htmlFor="package-route">Route</label>
          <input
            id="package-route"
            name="route"
            defaultValue={trip.route ?? ""}
          />
          <label htmlFor="package-start">Start place</label>
          <input
            id="package-start"
            name="start_place"
            defaultValue={trip.start_place ?? ""}
          />
          <label htmlFor="package-end">End place</label>
          <input
            id="package-end"
            name="end_place"
            defaultValue={trip.end_place ?? ""}
          />
          <label htmlFor="package-highlights">Highlights, one per line</label>
          <textarea
            id="package-highlights"
            name="highlights"
            defaultValue={(trip.highlights ?? []).join("\n")}
            rows={4}
          />
          <label htmlFor="package-interests">Interests, one per line</label>
          <textarea
            id="package-interests"
            name="interests"
            defaultValue={(trip.interests ?? []).join("\n")}
            rows={3}
          />
          <label htmlFor="package-stay">Accommodation notes</label>
          <textarea
            id="package-stay"
            name="accommodation"
            defaultValue={trip.accommodation ?? ""}
            rows={3}
          />
          <label htmlFor="package-meals">Meal notes</label>
          <textarea
            id="package-meals"
            name="meals"
            defaultValue={trip.meals ?? ""}
            rows={3}
          />
          <label htmlFor="package-transport">Transport notes</label>
          <textarea
            id="package-transport"
            name="transport"
            defaultValue={trip.transport ?? ""}
            rows={3}
          />
          <label htmlFor="package-optional">
            Optional activities, one per line
          </label>
          <textarea
            id="package-optional"
            name="optional_activities"
            defaultValue={(trip.optional_activities ?? []).join("\n")}
            rows={3}
          />
          <label htmlFor="package-seasonal">Seasonal notes</label>
          <textarea
            id="package-seasonal"
            name="seasonal"
            defaultValue={trip.seasonal ?? ""}
            rows={3}
          />
          <label htmlFor="package-editorial">Editorial status</label>
          <select
            id="package-editorial"
            name="editorial_status"
            defaultValue={trip.editorial_status ?? "research_draft"}
          >
            <option value="research_draft">Research draft</option>
            <option value="content_reviewed">Content reviewed</option>
            <option value="pricing_pending">Pricing pending</option>
            <option value="pricing_approved">Pricing approved</option>
            <option value="ready_for_publication">Ready for publication</option>
          </select>
          <fieldset>
            <legend>Categories</legend>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <label key={value} className="staff-check">
                <input
                  type="checkbox"
                  name="categories"
                  value={value}
                  defaultChecked={trip.categories.includes(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="staff-check">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={trip.featured}
            />
            Featured journey
          </label>
          <label htmlFor="package-inclusions">Inclusions, one per line</label>
          <textarea
            id="package-inclusions"
            name="inclusions"
            defaultValue={trip.inclusions.join("\n")}
            rows={4}
          />
          <label htmlFor="package-exclusions">Exclusions, one per line</label>
          <textarea
            id="package-exclusions"
            name="exclusions"
            defaultValue={trip.exclusions.join("\n")}
            rows={4}
          />
          <label htmlFor="package-photos">
            Photograph keys, in display order
          </label>
          <input
            id="package-photos"
            name="photos"
            defaultValue={trip.photos.join(", ")}
            required
          />
          <label htmlFor="package-sources">Source URLs, one per line</label>
          <textarea
            id="package-sources"
            name="source_urls"
            defaultValue={trip.source_urls.join("\n")}
            rows={3}
          />
          <h2>Itinerary</h2>
          {days.map((day) => (
            <fieldset key={day.day} className="staff-day">
              <legend>Day {day.day}</legend>
              <label htmlFor={`day-${day.day}-title`}>Title</label>
              <input
                id={`day-${day.day}-title`}
                name={`day-${day.day}-title`}
                defaultValue={day.title}
                required
              />
              <label htmlFor={`day-${day.day}-description`}>Description</label>
              <textarea
                id={`day-${day.day}-description`}
                name={`day-${day.day}-description`}
                defaultValue={day.description ?? ""}
                rows={3}
              />
              <label htmlFor={`day-${day.day}-location`}>Location</label>
              <input
                id={`day-${day.day}-location`}
                name={`day-${day.day}-location`}
                defaultValue={day.location ?? ""}
              />
              <label htmlFor={`day-${day.day}-activities`}>
                Activities, one per line
              </label>
              <textarea
                id={`day-${day.day}-activities`}
                name={`day-${day.day}-activities`}
                defaultValue={(day.activities ?? []).join("\n")}
                rows={3}
              />
              <label htmlFor={`day-${day.day}-optional`}>
                Optional activities, one per line
              </label>
              <textarea
                id={`day-${day.day}-optional`}
                name={`day-${day.day}-optional`}
                defaultValue={(day.optional_activities ?? []).join("\n")}
                rows={2}
              />
              <label htmlFor={`day-${day.day}-meals`}>Meals</label>
              <input
                id={`day-${day.day}-meals`}
                name={`day-${day.day}-meals`}
                defaultValue={day.meals ?? ""}
              />
              <label htmlFor={`day-${day.day}-accommodation`}>
                Accommodation
              </label>
              <input
                id={`day-${day.day}-accommodation`}
                name={`day-${day.day}-accommodation`}
                defaultValue={day.accommodation ?? ""}
              />
            </fieldset>
          ))}
          {trip.itinerary.length !== trip.duration_days && (
            <p role="status">
              This itinerary is incomplete and cannot be published.
            </p>
          )}
          <Button type="submit">Save draft changes</Button>
        </form>
        {(trip.market_observations ?? []).length > 0 ? (
          <section>
            <h2>Market observations</h2>
            <p>
              For staff review only. Americco pricing requires separate
              approval.
            </p>
            <ul className="staff-market">
              {trip.market_observations?.map((item) => (
                <li key={item.source_url + item.checked_at}>
                  <strong>
                    {new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: item.currency,
                      currencyDisplay: "code",
                      minimumFractionDigits: 0,
                    }).format(item.displayed_price_minor / 100)}{" "}
                    {item.basis === "unknown"
                      ? "(basis unconfirmed)"
                      : item.basis.replaceAll("_", " ")}
                  </strong>
                  <div>
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.source_website}
                    </a>
                    {" / "}Checked{" "}
                    <time dateTime={item.checked_at}>
                      {item.checked_at.slice(0, 10)}
                    </time>
                  </div>
                  <div>
                    {[
                      item.duration_days && `${item.duration_days} days`,
                      item.departure && `From ${item.departure}`,
                      item.hotel_category,
                      item.travel_window,
                      item.occupancy ?? "Occupancy unknown",
                    ]
                      .filter(Boolean)
                      .join(" / ")}
                  </div>
                  <div>
                    Flights{" "}
                    {item.flights_included == null
                      ? "unknown"
                      : item.flights_included
                        ? "included"
                        : "excluded"}
                    {" / "}Taxes{" "}
                    {item.taxes_included == null
                      ? "unknown"
                      : item.taxes_included
                        ? "included"
                        : "excluded"}
                  </div>
                  {item.conditions && <p>{item.conditions}</p>}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <form action={publish} className="staff-actions">
          <Button type="submit">
            {trip.status === "published" ? "Unpublish" : "Publish"}
          </Button>
        </form>
      </div>
    </Shell>
  );
}
