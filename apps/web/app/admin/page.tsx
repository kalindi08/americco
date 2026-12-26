import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentStaff, logoutStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import { Button } from "@/components/ui/button";
import "../home.css";
import "../catalog.css";
import "../staff/staff.css";

export const metadata = {
  title: "Staff admin | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function AdminHome() {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  return (
    <Shell skip="Skip to staff admin">
      <div className="page-band">
        <div className="container-page">
          <h1>Staff admin</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Signed in as {staff.email} ({staff.role}). Review draft packages and
          destination countries before they are treated as verified. Enquiry
          contact details stay masked until a sales role reveals them.
        </p>
        <div className="staff-actions">
          <Link href="/admin/packages" prefetch={false}>
            Review packages
          </Link>
          <Link href="/admin/destinations" prefetch={false}>
            Review destinations
          </Link>
          <Link href="/admin/enquiries" prefetch={false}>
            Review enquiries
          </Link>
          <Link href="/admin/newsletter" prefetch={false}>
            Review newsletter
          </Link>
          <Link href="/admin/affiliations" prefetch={false}>
            Review affiliations
          </Link>
          <Link href="/admin/payments" prefetch={false}>
            Review payment methods
          </Link>
          <form action={logoutStaff}>
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </Shell>
  );
}
