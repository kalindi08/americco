import { connection } from "next/server";
import { redirect } from "next/navigation";
import { StaffLoginForm } from "@/features/staff/login-form";
import { currentStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import "../../home.css";
import "../../catalog.css";
import "../staff.css";

export const metadata = {
  title: "Staff sign in | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function StaffLoginPage() {
  await connection();
  if (await currentStaff()) redirect("/admin");
  return (
    <Shell skip="Skip to staff sign in">
      <div className="page-band">
        <div className="container-page">
          <h1>Staff sign in</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="staff-login-panel">
          <p className="results-note">
            Editors and sales staff use this page. Customer accounts are not
            part of this preview.
          </p>
          <StaffLoginForm />
        </div>
      </div>
    </Shell>
  );
}
