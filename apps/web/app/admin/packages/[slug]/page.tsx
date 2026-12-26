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
    itinerary: { day: number; title: string; description: string | null }[];
    source_urls: string[];
    inclusions: string[];
    exclusions: string[];
    photos: string[];
    categories: string[];
    featured: boolean;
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
          <label htmlFor="package-overview">Overview</label>
          <textarea
            id="package-overview"
            name="overview"
            defaultValue={trip.overview}
            rows={6}
            required
          />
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
            </fieldset>
          ))}
          {trip.itinerary.length !== trip.duration_days && (
            <p role="status">
              This itinerary is incomplete and cannot be published.
            </p>
          )}
          <Button type="submit">Save draft changes</Button>
        </form>
        <form action={publish} className="staff-actions">
          <Button type="submit">
            {trip.status === "published" ? "Unpublish" : "Publish"}
          </Button>
        </form>
      </div>
    </Shell>
  );
}
