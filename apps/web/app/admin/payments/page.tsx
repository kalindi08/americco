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
          Americco Holidays does not take customer payments. The public footer
          lists a FastMyTrip payment option only after that method is verified
          for the relevant booking channel.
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
            No verified FastMyTrip payment methods are recorded. The public
            payment strip currently shows labelled sample marks.
          </p>
        )}
        <section aria-labelledby="payment-fixture-preview">
          <h2 id="payment-fixture-preview">Development fixture preview</h2>
          <p>
            These marks are labelled sample artwork. They are not payment
            brands. The public footer uses them until verified FastMyTrip
            methods replace them.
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
