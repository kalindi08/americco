import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { currentStaff } from "@/features/staff/actions";
import { updateEnquiryStatus } from "@/features/staff/enquiry-actions";
import { EnquiryContact } from "@/features/staff/enquiry-detail";
import { Shell } from "@/features/destinations/shell";
import { staffApi } from "@/lib/api/staff";
import "../../../home.css";
import "../../../catalog.css";
import "../../../staff/staff.css";

export const metadata = {
  title: "Enquiry detail | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function AdminEnquiryDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  if (!["superadmin", "admin", "editor", "sales"].includes(staff.role))
    return (
      <Shell skip="Skip to enquiry detail">
        <div className="page-band">
          <div className="container-page">
            <h1>Enquiry unavailable</h1>
          </div>
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          <p role="status">This staff role cannot review enquiries.</p>
        </div>
      </Shell>
    );
  const { id } = await params;
  const result = await staffApi(`/api/v1/admin/enquiries/${id}`);
  if (result.status === 404) notFound();
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return (
      <Shell skip="Skip to enquiry detail">
        <div className="page-band">
          <div className="container-page">
            <h1>Enquiry unavailable</h1>
          </div>
        </div>
      </Shell>
    );
  const item = result.data as {
    kind: string;
    status: string;
    name: string;
    email: string | null;
    phone: string | null;
    message: string;
    revealed: boolean;
  };
  async function save(form: FormData) {
    "use server";
    await updateEnquiryStatus(id, form);
  }
  const canReveal = ["superadmin", "admin", "sales"].includes(staff.role);
  return (
    <Shell skip="Skip to enquiry detail">
      <div className="page-band">
        <div className="container-page">
          <h1>Enquiry</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          {item.kind} · {item.status}
        </p>
        <p>
          Trip details stay available for planning. Contact fields stay masked
          by default.
        </p>
        <EnquiryContact
          id={id}
          initial={{
            name: item.name,
            email: item.email,
            phone: item.phone,
            message: item.message,
            revealed: item.revealed,
          }}
          canReveal={canReveal}
        />
        {canReveal && (
          <form action={save} className="staff-form">
            <label htmlFor="enquiry-status">Status</label>
            <select
              id="enquiry-status"
              name="status"
              defaultValue={item.status}
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <Button type="submit">Update status</Button>
          </form>
        )}
      </div>
    </Shell>
  );
}
