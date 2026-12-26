import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { currentStaff } from "@/features/staff/actions";
import {
  publishAttraction,
  saveAttraction,
} from "@/features/staff/destination-actions";
import { Shell } from "@/features/destinations/shell";
import { staffApi } from "@/lib/api/staff";
import "../../../../../home.css";
import "../../../../../catalog.css";
import "../../../../../staff/staff.css";

export const metadata = {
  title: "Edit attraction | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function AdminAttractionEdit({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; city: string; attraction: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor"].includes(staff.role))
    return (
      <Shell skip="Skip to attraction edit">
        <div className="page-band">
          <div className="container-page">
            <h1>Attraction unavailable</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review destinations.</p>
        </div>
      </Shell>
    );
  const { slug, city, attraction: attractionSlug } = await params;
  const query = await searchParams;
  const result = await staffApi(
    `/api/v1/admin/destinations/${slug}/cities/${city}/attractions/${attractionSlug}`,
  );
  if (result.status === 404) notFound();
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return (
      <Shell skip="Skip to attraction edit">
        <div className="page-band">
          <div className="container-page">
            <h1>Attraction unavailable</h1>
          </div>
        </div>
      </Shell>
    );
  const attraction = result.data as {
    name: string;
    status: string;
    city_name: string;
    summary: string;
    description: string | null;
    official_url: string | null;
    seo_title: string | null;
    seo_description: string | null;
    featured: boolean;
    sources: { organization: string; kind: string; url: string | null }[];
  };
  async function save(form: FormData) {
    "use server";
    await saveAttraction(slug, city, attractionSlug, form);
  }
  async function publish() {
    "use server";
    await publishAttraction(
      slug,
      city,
      attractionSlug,
      attraction.status !== "published",
    );
  }
  return (
    <Shell skip="Skip to attraction edit">
      <div className="page-band">
        <div className="container-page">
          <h1>{attraction.name}</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p className="staff-back">
          <Link href={`/admin/destinations/${slug}/${city}`} prefetch={false}>
            Back to {attraction.city_name}
          </Link>
        </p>
        <p>
          Status: {attraction.status}. Opening hours and fees stay read-only
          until they are separately verified. Attraction sources are not
          recorded yet.
        </p>
        {query.saved === "1" && <p role="status">Attraction changes saved.</p>}
        {query.saved === "0" && (
          <p role="alert">Those attraction changes were not accepted.</p>
        )}
        {query.publish === "0" && (
          <p role="alert">
            This attraction cannot be published until it has a summary.
          </p>
        )}
        {attraction.official_url && (
          <p>Official website: {attraction.official_url}</p>
        )}
        <form className="staff-form staff-form-wide" action={save}>
          <label htmlFor="attraction-summary">Summary</label>
          <textarea
            id="attraction-summary"
            name="summary"
            defaultValue={attraction.summary}
            rows={3}
            required
            maxLength={200}
          />
          <label htmlFor="attraction-description">Description</label>
          <textarea
            id="attraction-description"
            name="description"
            defaultValue={attraction.description ?? ""}
            rows={6}
          />
          <label htmlFor="attraction-seo-title">SEO title</label>
          <input
            id="attraction-seo-title"
            name="seo_title"
            defaultValue={attraction.seo_title ?? ""}
            maxLength={70}
          />
          <label htmlFor="attraction-seo-description">SEO description</label>
          <textarea
            id="attraction-seo-description"
            name="seo_description"
            defaultValue={attraction.seo_description ?? ""}
            rows={3}
            maxLength={160}
          />
          <label className="staff-check">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={attraction.featured}
            />
            Featured attraction
          </label>
          <Button type="submit">Save draft changes</Button>
        </form>
        <h2>Sources</h2>
        {attraction.sources.length === 0 ? (
          <p role="status">No sources are recorded for this attraction.</p>
        ) : (
          <ul className="staff-sources">
            {attraction.sources.map((source) => (
              <li key={`${source.organization}-${source.url ?? source.kind}`}>
                {source.organization} · {source.kind}
                {source.url ? ` · ${source.url}` : ""}
              </li>
            ))}
          </ul>
        )}
        <form action={publish} className="staff-actions">
          <Button type="submit">
            {attraction.status === "published" ? "Unpublish" : "Publish"}
          </Button>
        </form>
      </div>
    </Shell>
  );
}
