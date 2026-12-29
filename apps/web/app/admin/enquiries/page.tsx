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
  title: "Enquiry review | Americco Holidays",
  robots: { index: false, follow: false },
};

type Item = {
  id: string;
  kind: string;
  status: string;
  created_at: string;
  name: string;
  email: string | null;
};

export default async function AdminEnquiries() {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor", "sales"].includes(staff.role))
    return (
      <Shell skip="Skip to enquiry review">
        <div className="page-band">
          <div className="container-page">
            <h1>Enquiry review</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review enquiries.</p>
        </div>
      </Shell>
    );
  const result = await staffApi("/api/v1/admin/enquiries");
  const items =
    result.status === 200 &&
    result.data &&
    typeof result.data === "object" &&
    Array.isArray((result.data as { items?: unknown }).items)
      ? ((result.data as { items: Item[] }).items ?? [])
      : [];
  return (
    <Shell skip="Skip to enquiry review">
      <div className="page-band">
        <div className="container-page">
          <h1>Enquiry review</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Names, emails and phone numbers stay masked until a sales role reveals
          a record.
          {process.env.APP_ENV !== "production" &&
            " Local test enquiries only."}
        </p>
        {result.status !== 200 ? (
          <p role="status">Enquiry review is unavailable right now.</p>
        ) : items.length === 0 ? (
          <p role="status">No enquiries are waiting.</p>
        ) : (
          <table className="staff-table">
            <thead>
              <tr>
                <th>Received</th>
                <th>Kind</th>
                <th>From</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.created_at.slice(0, 10)}</td>
                  <td>{item.kind}</td>
                  <td>
                    <Link href={`/admin/enquiries/${item.id}`} prefetch={false}>
                      {item.name}
                    </Link>
                    <div>{item.email ?? "No email"}</div>
                  </td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Shell>
  );
}
