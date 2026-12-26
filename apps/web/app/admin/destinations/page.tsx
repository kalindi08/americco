import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import { staffApi } from "@/lib/api/staff";
import "../../home.css";
import "../../catalog.css";
import "../../staff/staff.css";

export const metadata = {
  title: "Destination review | Americco Holidays",
  robots: { index: false, follow: false },
};

type Item = {
  slug: string;
  name: string;
  status: string;
  region: string | null;
  featured: boolean;
};

export default async function AdminDestinations({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor"].includes(staff.role))
    return (
      <Shell skip="Skip to destination review">
        <div className="page-band">
          <div className="container-page">
            <h1>Destination review</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review destinations.</p>
        </div>
      </Shell>
    );
  const params = await searchParams;
  const query = new URLSearchParams();
  if (typeof params.status === "string" && params.status)
    query.set("status", params.status);
  if (typeof params.q === "string" && params.q.trim())
    query.set("q", params.q.trim());
  const suffix = query.size ? `?${query}` : "";
  const result = await staffApi(`/api/v1/admin/destinations${suffix}`);
  const page =
    result.status === 200 && result.data && typeof result.data === "object"
      ? (result.data as { items?: Item[]; total?: number })
      : null;
  const items = Array.isArray(page?.items) ? page.items : [];
  const total = typeof page?.total === "number" ? page.total : items.length;
  return (
    <Shell skip="Skip to destination review">
      <div className="page-band">
        <div className="container-page">
          <h1>Destination review</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Countries stay labelled as drafts on the public preview until an
          editor verifies the facts and publishes them. Do not invent visa
          advice or office details here.
        </p>
        <form className="staff-actions" method="get">
          <label>
            Status
            <select
              name="status"
              defaultValue={
                typeof params.status === "string" ? params.status : ""
              }
            >
              <option value="">All</option>
              <option value="review">Review</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>
          <label>
            Search
            <input
              name="q"
              defaultValue={typeof params.q === "string" ? params.q : ""}
            />
          </label>
          <button type="submit">Filter</button>
        </form>
        {result.status !== 200 ? (
          <p role="status">Destination review is unavailable right now.</p>
        ) : items.length === 0 ? (
          <p role="status">No destinations match these filters.</p>
        ) : (
          <>
            <p role="status">
              {total} {total === 1 ? "country" : "countries"} in this list
            </p>
            <div className="staff-table-wrap">
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Country</th>
                    <th>Region</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.slug}>
                      <td>
                        <Link
                          href={`/admin/destinations/${item.slug}`}
                          prefetch={false}
                        >
                          {item.name}
                        </Link>
                        {item.featured ? <div>Featured</div> : null}
                      </td>
                      <td>{item.region ?? "—"}</td>
                      <td>{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}
