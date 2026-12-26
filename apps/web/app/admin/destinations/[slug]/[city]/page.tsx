import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { currentStaff } from "@/features/staff/actions";
import { publishCity, saveCity } from "@/features/staff/destination-actions";
import { Shell } from "@/features/destinations/shell";
import { staffApi } from "@/lib/api/staff";
import "../../../../home.css";
import "../../../../catalog.css";
import "../../../../staff/staff.css";

export const metadata = {
  title: "Edit city | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function AdminCityEdit({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; city: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor"].includes(staff.role))
    return (
      <Shell skip="Skip to city edit">
        <div className="page-band">
          <div className="container-page">
            <h1>City unavailable</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review destinations.</p>
        </div>
      </Shell>
    );
  const { slug, city: citySlug } = await params;
  const query = await searchParams;
  const result = await staffApi(
    `/api/v1/admin/destinations/${slug}/cities/${citySlug}`,
  );
  if (result.status === 404) notFound();
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return (
      <Shell skip="Skip to city edit">
        <div className="page-band">
          <div className="container-page">
            <h1>City unavailable</h1>
          </div>
        </div>
      </Shell>
    );
  const city = result.data as {
    name: string;
    status: string;
    kind: string;
    country: string;
    country_name: string;
    summary: string;
    introduction: string | null;
    seo_title: string | null;
    seo_description: string | null;
    featured: boolean;
    sources: { organization: string; kind: string; url: string | null }[];
  };
  const attractionsResult = await staffApi(
    `/api/v1/admin/destinations/${slug}/cities/${citySlug}/attractions`,
  );
  const attractions =
    attractionsResult.status === 200 &&
    attractionsResult.data &&
    typeof attractionsResult.data === "object" &&
    Array.isArray((attractionsResult.data as { items?: unknown }).items)
      ? ((
          attractionsResult.data as {
            items: { slug: string; name: string; status: string }[];
          }
        ).items ?? [])
      : [];
  async function save(form: FormData) {
    "use server";
    await saveCity(slug, citySlug, form);
  }
  async function publish() {
    "use server";
    await publishCity(slug, citySlug, city.status !== "published");
  }
  return (
    <Shell skip="Skip to city edit">
      <div className="page-band">
        <div className="container-page">
          <h1>{city.name}</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p className="staff-back">
          <Link href={`/admin/destinations/${slug}`} prefetch={false}>
            Back to {city.country_name}
          </Link>
        </p>
        <p>
          Status: {city.status}. Kind: {city.kind}. Publishing records that an
          editor checked the current summary. City sources are not recorded yet.
        </p>
        {query.saved === "1" && <p role="status">City changes saved.</p>}
        {query.saved === "0" && (
          <p role="alert">Those city changes were not accepted.</p>
        )}
        {query.publish === "0" && (
          <p role="alert">
            This city cannot be published until it has a summary.
          </p>
        )}
        <form className="staff-form staff-form-wide" action={save}>
          <label htmlFor="city-summary">Summary</label>
          <textarea
            id="city-summary"
            name="summary"
            defaultValue={city.summary}
            rows={3}
            required
            maxLength={200}
          />
          <label htmlFor="city-introduction">Introduction</label>
          <textarea
            id="city-introduction"
            name="introduction"
            defaultValue={city.introduction ?? ""}
            rows={6}
          />
          <label htmlFor="city-seo-title">SEO title</label>
          <input
            id="city-seo-title"
            name="seo_title"
            defaultValue={city.seo_title ?? ""}
            maxLength={70}
          />
          <label htmlFor="city-seo-description">SEO description</label>
          <textarea
            id="city-seo-description"
            name="seo_description"
            defaultValue={city.seo_description ?? ""}
            rows={3}
            maxLength={160}
          />
          <label className="staff-check">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={city.featured}
            />
            Featured city
          </label>
          <Button type="submit">Save draft changes</Button>
        </form>
        <h2>Attractions</h2>
        {attractions.length === 0 ? (
          <p role="status">No attractions are recorded for this city.</p>
        ) : (
          <ul className="staff-sources">
            {attractions.map((attraction) => (
              <li key={attraction.slug}>
                <Link
                  href={`/admin/destinations/${slug}/${citySlug}/${attraction.slug}`}
                  prefetch={false}
                >
                  {attraction.name}
                </Link>
                {` · ${attraction.status}`}
              </li>
            ))}
          </ul>
        )}
        <h2>Sources</h2>
        {city.sources.length === 0 ? (
          <p role="status">No sources are recorded for this city.</p>
        ) : (
          <ul className="staff-sources">
            {city.sources.map((source) => (
              <li key={`${source.organization}-${source.url ?? source.kind}`}>
                {source.organization} · {source.kind}
                {source.url ? ` · ${source.url}` : ""}
              </li>
            ))}
          </ul>
        )}
        <form action={publish} className="staff-actions">
          <Button type="submit">
            {city.status === "published" ? "Unpublish" : "Publish"}
          </Button>
        </form>
      </div>
    </Shell>
  );
}
