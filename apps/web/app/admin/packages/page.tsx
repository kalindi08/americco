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
  title: "Package review | Americco Holidays",
  robots: { index: false, follow: false },
};

type Item = {
  slug: string;
  title: string;
  status: string;
  source: string;
  duration_days: number;
  categories: string[];
};

export default async function AdminPackages({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor"].includes(staff.role))
    return (
      <Shell skip="Skip to package review">
        <div className="page-band">
          <div className="container-page">
            <h1>Package review</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review packages.</p>
        </div>
      </Shell>
    );
  const params = await searchParams;
  const query = new URLSearchParams();
  if (typeof params.status === "string") query.set("status", params.status);
  if (typeof params.category === "string")
    query.set("category", params.category);
  const suffix = query.size ? `?${query}` : "";
  const result = await staffApi(`/api/v1/admin/packages${suffix}`);
  const items =
    result.status === 200 &&
    result.data &&
    typeof result.data === "object" &&
    Array.isArray((result.data as { items?: unknown }).items)
      ? ((result.data as { items: Item[] }).items ?? [])
      : [];
  return (
    <Shell skip="Skip to package review">
      <div className="page-band">
        <div className="container-page">
          <h1>Package review</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Drafts stay off the public catalogue until an editor publishes them.
          Research packages have no verified price.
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
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          <label>
            Category
            <select
              name="category"
              defaultValue={
                typeof params.category === "string" ? params.category : ""
              }
            >
              <option value="">All</option>
              <option value="israel">Israel</option>
              <option value="india">India</option>
              <option value="international">International</option>
              <option value="pilgrimage">Pilgrimage</option>
            </select>
          </label>
          <button type="submit">Filter</button>
        </form>
        {result.status !== 200 ? (
          <p role="status">Package review is unavailable right now.</p>
        ) : items.length === 0 ? (
          <p role="status">No packages match these filters.</p>
        ) : (
          <table className="staff-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Status</th>
                <th>Categories</th>
                <th>Days</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.slug}>
                  <td>
                    <Link
                      href={`/admin/packages/${item.slug}`}
                      prefetch={false}
                    >
                      {item.title}
                    </Link>
                    <div>{item.source}</div>
                  </td>
                  <td>{item.status}</td>
                  <td>{item.categories.join(", ") || "—"}</td>
                  <td>{item.duration_days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Shell>
  );
}
