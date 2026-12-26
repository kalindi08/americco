import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { currentStaff } from "@/features/staff/actions";
import {
  publishDestination,
  saveDestination,
} from "@/features/staff/destination-actions";
import { Shell } from "@/features/destinations/shell";
import { staffApi } from "@/lib/api/staff";
import "../../../home.css";
import "../../../catalog.css";
import "../../../staff/staff.css";

export const metadata = {
  title: "Edit destination | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function AdminDestinationEdit({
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
      <Shell skip="Skip to destination edit">
        <div className="page-band">
          <div className="container-page">
            <h1>Destination unavailable</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review destinations.</p>
        </div>
      </Shell>
    );
  const { slug } = await params;
  const query = await searchParams;
  const result = await staffApi(`/api/v1/admin/destinations/${slug}`);
  if (result.status === 404) notFound();
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return (
      <Shell skip="Skip to destination edit">
        <div className="page-band">
          <div className="container-page">
            <h1>Destination unavailable</h1>
          </div>
        </div>
      </Shell>
    );
  const country = result.data as {
    name: string;
    status: string;
    iso2: string;
    capital: string | null;
    summary: string;
    introduction: string | null;
    seo_title: string | null;
    seo_description: string | null;
    featured: boolean;
    sources: { organization: string; kind: string; url: string | null }[];
  };
  const citiesResult = await staffApi(
    `/api/v1/admin/destinations/${slug}/cities`,
  );
  const cities =
    citiesResult.status === 200 &&
    citiesResult.data &&
    typeof citiesResult.data === "object" &&
    Array.isArray((citiesResult.data as { items?: unknown }).items)
      ? ((
          citiesResult.data as {
            items: { slug: string; name: string; status: string }[];
          }
        ).items ?? [])
      : [];
  async function save(form: FormData) {
    "use server";
    await saveDestination(slug, form);
  }
  async function publish() {
    "use server";
    await publishDestination(slug, country.status !== "published");
  }
  return (
    <Shell skip="Skip to destination edit">
      <div className="page-band">
        <div className="container-page">
          <h1>{country.name}</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p className="staff-back">
          <Link href="/admin/destinations" prefetch={false}>
            Back to destination review
          </Link>
        </p>
        <p>
          Status: {country.status}. ISO facts stay read-only. Publishing records
          that an editor checked the current summary and sources.
        </p>
        {query.saved === "1" && <p role="status">Destination changes saved.</p>}
        {query.saved === "0" && (
          <p role="alert">Those destination changes were not accepted.</p>
        )}
        {query.publish === "0" && (
          <p role="alert">
            This country cannot be published until it has a summary and at least
            one source.
          </p>
        )}
        <dl className="staff-detail">
          <dt>ISO</dt>
          <dd>{country.iso2}</dd>
          <dt>Capital</dt>
          <dd>{country.capital ?? "—"}</dd>
        </dl>
        <form className="staff-form staff-form-wide" action={save}>
          <label htmlFor="destination-summary">Summary</label>
          <textarea
            id="destination-summary"
            name="summary"
            defaultValue={country.summary}
            rows={3}
            required
            maxLength={200}
          />
          <label htmlFor="destination-introduction">Introduction</label>
          <textarea
            id="destination-introduction"
            name="introduction"
            defaultValue={country.introduction ?? ""}
            rows={6}
          />
          <label htmlFor="destination-seo-title">SEO title</label>
          <input
            id="destination-seo-title"
            name="seo_title"
            defaultValue={country.seo_title ?? ""}
            maxLength={70}
          />
          <label htmlFor="destination-seo-description">SEO description</label>
          <textarea
            id="destination-seo-description"
            name="seo_description"
            defaultValue={country.seo_description ?? ""}
            rows={3}
            maxLength={160}
          />
          <label className="staff-check">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={country.featured}
            />
            Featured country
          </label>
          <Button type="submit">Save draft changes</Button>
        </form>
        <h2>Cities</h2>
        {cities.length === 0 ? (
          <p role="status">No cities are recorded for this country.</p>
        ) : (
          <ul className="staff-sources">
            {cities.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/admin/destinations/${slug}/${city.slug}`}
                  prefetch={false}
                >
                  {city.name}
                </Link>
                {` · ${city.status}`}
              </li>
            ))}
          </ul>
        )}
        <h2>Sources</h2>
        {country.sources.length === 0 ? (
          <p role="status">No sources are recorded for this country.</p>
        ) : (
          <ul className="staff-sources">
            {country.sources.map((source) => (
              <li key={`${source.organization}-${source.url ?? source.kind}`}>
                {source.organization} · {source.kind}
                {source.url ? ` · ${source.url}` : ""}
              </li>
            ))}
          </ul>
        )}
        <form action={publish} className="staff-actions">
          <Button type="submit">
            {country.status === "published" ? "Unpublish" : "Publish"}
          </Button>
        </form>
      </div>
    </Shell>
  );
}
