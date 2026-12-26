import {
  BrandLogoMarquee,
  type BrandLogoItem,
} from "../marquee/brand-logo-marquee";
import type { PaymentMethod } from "../payments/methods";
import "../marquee/marquee.css";

export function PaymentMethodsStrip({
  items,
  preview = false,
}: {
  items: Array<PaymentMethod | BrandLogoItem>;
  preview?: boolean;
}) {
  const logos: BrandLogoItem[] = items.map((item) =>
    "displayName" in item
      ? {
          id: item.id,
          name: item.displayName,
          src: item.logoSrc,
          alt: item.alt,
        }
      : item,
  );
  if (!logos.length) return null;
  const looping = logos.length >= 4;
  return (
    <section className="footer-payments" aria-labelledby="footer-payments">
      <div className="footer-payments-row">
        <h2 id="footer-payments">Payment options via FastMyTrip</h2>
        {looping ? (
          <BrandLogoMarquee
            items={logos}
            label="Payment options via FastMyTrip"
            speed={30}
            direction="right"
            variant="payment"
          />
        ) : (
          <ul className="footer-payments-static">
            {logos.map((item) => (
              <li key={item.id}>
                <span className="brand-logo-plate">
                  {/* Authorized marks keep their own proportions. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.src} alt={item.alt} width={96} height={28} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="footer-payments-note">
        {preview
          ? "Sample payment marks for preview. Verified FastMyTrip methods will replace these."
          : "Available payment methods may vary by booking and destination."}
      </p>
    </section>
  );
}
