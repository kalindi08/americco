import Link from "next/link";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import { TermsContents } from "@/features/legal/contents";
import { paymentSchedule, termsSections } from "@/features/legal/terms";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Terms and conditions",
  description:
    "Booking, payment, cancellation and travel terms supplied for Americco Holidays Pvt Ltd.",
  path: "/terms",
});

export default async function TermsPage() {
  await connection();
  return (
    <Shell skip="Skip to terms">
      <CompanyHero
        title="Terms and conditions"
        lede="Americco Holidays Pvt Ltd booking, payment, cancellation and travel terms."
        photo="switzerland"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="legal-layout">
          <TermsContents
            items={[
              { id: "payment-schedule", title: "Payment schedule" },
              ...termsSections.map((section) => ({
                id: section.id,
                title: section.title,
              })),
            ]}
          />
          <article className="legal-doc">
            <div className="catalog-notice">
              <p>
                This preview does not take bookings or payments. These terms are
                the owner-supplied document for Americco Holidays Pvt Ltd. The
                interpretation section names Connaught Place Services LLP and
                describes visa-facilitation services. Confirm the legal entity
                before launch.
              </p>
            </div>
            <section
              className="detail-section"
              aria-labelledby="payment-schedule"
            >
              <h2 id="payment-schedule" tabIndex={-1}>
                Payment schedule
              </h2>
              <p>
                Package amount due before departure, as listed in the supplied
                booking and cancellation policy.
              </p>
              <div className="legal-table-wrap">
                <table>
                  <caption className="sr-only">
                    Package amount to be paid before departure
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Before departure</th>
                      <th scope="col">Package amount to be paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentSchedule.map(([when, amount]) => (
                      <tr key={when}>
                        <th scope="row">{when}</th>
                        <td>{amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            {termsSections.map((section) => (
              <section
                key={section.id}
                className="detail-section"
                aria-labelledby={section.id}
              >
                <h2 id={section.id} tabIndex={-1}>
                  {section.title}
                </h2>
                {section.blocks.map((block, index) =>
                  block.type === "p" ? (
                    <p key={`${section.id}-p-${index}`}>{block.text}</p>
                  ) : (
                    <ul key={`${section.id}-ul-${index}`}>
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ),
                )}
              </section>
            ))}
            <p className="legal-close">
              Questions about these terms can go through{" "}
              <Link href="/contact" prefetch={false}>
                Contact
              </Link>
              .
            </p>
          </article>
        </div>
      </div>
    </Shell>
  );
}
