import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentStaff } from "@/features/staff/actions";
import { Shell } from "@/features/destinations/shell";
import { BrandLogoMarquee } from "@/features/marquee/brand-logo-marquee";
import { affiliationFixtures } from "@/features/marquee/fixtures";
import { PaymentMethodsStrip } from "@/features/footer/payments";
import { paymentFixtures } from "@/features/payments/fixtures";
import { listPublicPaymentMethods } from "@/features/payments/methods";
import "../../home.css";
import "../../catalog.css";
import "../../staff/staff.css";

export const metadata = {
  title: "Payment method review | Americco Holidays",
  robots: { index: false, follow: false },
};

export default async function AdminPayments() {
  await connection();
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  const published = listPublicPaymentMethods();
  return (
    <Shell skip="Skip to payment method review">
      <div className="page-band">
        <div className="container-page">
          <h1>Payment method review</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p>
          Americco Holidays does not take customer payments. The footer shows
          the payment categories supplied by Americco until verified
          channel-specific records are available.
        </p>
        {published.length ? (
          <ul>
            {published.map((item) => (
              <li key={item.id}>
                {item.displayName}: {item.provider}, last verified{" "}
                {item.lastVerified}
              </li>
            ))}
          </ul>
        ) : (
          <p role="status">
            No channel-specific records yet. The footer shows general payment
            options.
          </p>
        )}
        <section aria-labelledby="payment-fixture-preview">
          <h2 id="payment-fixture-preview">Development fixture preview</h2>
          <p>
            These sample marks and payment options are for internal layout
            testing only.
          </p>
          <div className="payment-preview">
            <BrandLogoMarquee
              items={affiliationFixtures}
              label="Development affiliation fixtures"
            />
            <PaymentMethodsStrip items={paymentFixtures} preview />
          </div>
        </section>
      </div>
    </Shell>
  );
}
