import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import { BrandLogoMarquee } from "@/features/marquee/brand-logo-marquee";
import { affiliationFixtures } from "@/features/marquee/fixtures";
import { staffApi } from "@/lib/api/staff";
import "../../home.css";
import "../../catalog.css";
import "../../staff/staff.css";

export const metadata = {
  title: "Affiliation review | Americco Holidays",
  robots: { index: false, follow: false },
};

type Item = {
  slug: string;
  organization_name: string;
  affiliation_type: string;
  affiliated_entity: string;
  verification_status: string;
  logo_usage_authorized: boolean;
  status: string;
  expires_at: string | null;
};

export default async function AdminAffiliations() {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  const result = await staffApi("/api/v1/admin/affiliations");
  const items =
    result.status === 200 &&
    result.data &&
    typeof result.data === "object" &&
    Array.isArray((result.data as { items?: unknown }).items)
      ? ((result.data as { items: Item[] }).items ?? [])
      : [];
  return (
    <Shell skip="Skip to affiliation review">
      <div className="page-band">
        <div className="container-page">
          <h1>Affiliation review</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Public pages show a recognition mark only after Americco affiliation,
          logo authorization and verification are recorded. FastMyTrip marks
          stay separate. No organization is listed from an exhibition visit
          alone.
        </p>
        {items.length ? (
          <ul>
            {items.map((item) => (
              <li key={item.slug}>
                {item.organization_name}: {item.affiliation_type},{" "}
                {item.affiliated_entity}, {item.verification_status},{" "}
                {item.status}
                {item.logo_usage_authorized ? "" : ", logo not authorized"}
                {item.expires_at ? `, expires ${item.expires_at}` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p role="status">
            No affiliation records are stored. The public footer currently shows
            labelled sample marks until verified Americco records exist.
          </p>
        )}
        <section aria-labelledby="fixture-preview">
          <h2 id="fixture-preview">Development fixture preview</h2>
          <p>
            These marks are labelled sample artwork. They are not verified
            affiliations. The public footer uses them until verified records
            replace them.
          </p>
          <div className="affiliation-preview">
            <BrandLogoMarquee
              items={affiliationFixtures}
              label="Development fixture logos"
            />
          </div>
        </section>
      </div>
    </Shell>
  );
}
