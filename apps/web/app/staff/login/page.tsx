import "@fontsource-variable/newsreader/standard.css";
import { Photo } from "@/features/home/photography";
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
      <div id="details" tabIndex={-1} className="staff-entry">
        <div className="staff-entry-view">
          <Photo name="alpine" priority decorative sizes="100vw" />
        </div>
        <div className="staff-login-panel">
          <h1>Staff sign in</h1>
          <p className="results-note">
            Use your Americco work email and have your authenticator ready.
          </p>
          <StaffLoginForm />
        </div>
      </div>
    </Shell>
  );
}
