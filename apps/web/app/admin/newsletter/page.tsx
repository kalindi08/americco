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
  title: "Newsletter review | Americco Holidays",
  robots: { index: false, follow: false },
};

type Item = {
  id: string;
  status: string;
  consent_at: string;
  created_at: string;
  email: string;
};

export default async function AdminNewsletter() {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor", "sales"].includes(staff.role))
    return (
      <Shell skip="Skip to newsletter review">
        <div className="page-band">
          <div className="container-page">
            <h1>Newsletter review</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">
            This staff role cannot review newsletter subscribers.
          </p>
        </div>
      </Shell>
    );
  const result = await staffApi("/api/v1/admin/newsletter");
  const items =
    result.status === 200 &&
    result.data &&
    typeof result.data === "object" &&
    Array.isArray((result.data as { items?: unknown }).items)
      ? ((result.data as { items: Item[] }).items ?? [])
      : [];
  return (
    <Shell skip="Skip to newsletter review">
      <div className="page-band">
        <div className="container-page">
          <h1>Newsletter review</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Emails stay masked. A sales role can reveal a record from the API.
          Local test subscriptions only.
        </p>
        {result.status !== 200 ? (
          <p role="status">Newsletter review is unavailable right now.</p>
        ) : items.length === 0 ? (
          <p role="status">No newsletter subscriptions are stored.</p>
        ) : (
          <table className="staff-table">
            <thead>
              <tr>
                <th>Received</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.created_at.slice(0, 10)}</td>
                  <td>{item.email}</td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p>
          <Link href="/admin" prefetch={false}>
            Back to staff admin
          </Link>
        </p>
      </div>
    </Shell>
  );
}
