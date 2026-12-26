import Link from "next/link";
import { ArrowRight, Compass, Mail } from "lucide-react";
import { Brand } from "../home/brand";
import { BackToTop } from "./back-to-top";
import { FooterCta } from "./cta";
import { FooterNavColumns } from "./nav-columns";
import { NewsletterForm } from "./newsletter-form";
import type { FooterNav } from "./nav";
import { FooterPresence } from "./presence";
import { FooterRecognition, type PublicAffiliation } from "./recognition";
import { PaymentMethodsStrip } from "./payments";
import {
  footerAffiliationItems,
  footerPaymentItems,
  usingSampleAffiliations,
  usingSamplePayments,
} from "./preview";
import { FooterVisibility } from "./visibility";
import type { PaymentMethod } from "../payments/methods";
import "@/features/form/forms.css";
import "./footer.css";

export function FooterView({
  nav,
  newsletter,
  affiliations = [],
  payments = [],
}: {
  nav: FooterNav;
  newsletter: boolean;
  affiliations?: PublicAffiliation[];
  payments?: PaymentMethod[];
}) {
  const year = new Date().getFullYear();
  const affiliationItems = footerAffiliationItems(affiliations);
  const paymentItems = footerPaymentItems(payments);
  const sampleAffiliations = usingSampleAffiliations(affiliations);
  const samplePayments = usingSamplePayments(payments);
  return (
    <FooterVisibility cta={<FooterCta />}>
      <footer
        className={
          affiliationItems.length || paymentItems.length
            ? "site-footer site-footer--strips"
            : "site-footer"
        }
      >
        <div className="footer-atlas" aria-hidden="true">
          <svg viewBox="0 0 1200 520" focusable="false">
            <g>
              {DOTS.map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" />
              ))}
            </g>
            <path d="M70 360 C 250 300, 390 410, 560 330 S 900 250, 1140 310" />
            <circle className="footer-atlas-stop" cx="210" cy="338" r="3.2" />
            <circle className="footer-atlas-stop" cx="560" cy="330" r="3.2" />
            <circle className="footer-atlas-stop" cx="980" cy="286" r="3.2" />
          </svg>
        </div>
        <div className="container-page footer-main">
          <div className="footer-brand">
            <Link prefetch={false} href="/">
              <Brand />
            </Link>
            <p>
              Americco Holidays helps travellers from India plan flights and
              holidays. FastMyTrip remains responsible for booking and payment.
            </p>
          </div>
          <FooterNavColumns columns={nav.columns} />
          <div className="footer-aside">
            <NewsletterForm enabled={newsletter} />
            <div className="footer-contact">
              <h2>Contact our team</h2>
              <p>
                Telephone, WhatsApp, email and opening hours will be listed here
                when they are verified.
              </p>
              <Link
                prefetch={false}
                href="/contact"
                className="footer-contact-action"
              >
                <span>
                  <Mail size={16} aria-hidden="true" />
                  Send an enquiry
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                prefetch={false}
                href="/customize"
                className="footer-contact-action"
              >
                <span>
                  <Compass size={16} aria-hidden="true" />
                  Plan a trip
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
        <div className="container-page">
          <FooterPresence cards={nav.presence} />
        </div>
        {affiliationItems.length ? (
          <div className="container-page">
            <FooterRecognition
              items={affiliationItems}
              preview={sampleAffiliations}
            />
          </div>
        ) : null}
        <div className="container-page footer-close">
          {paymentItems.length ? (
            <PaymentMethodsStrip
              items={paymentItems}
              preview={samplePayments}
            />
          ) : null}
          <div className="footer-bar">
            <p>
              © {year} Americco Holidays Pvt Ltd. Americco Holidays plans trips.
              FastMyTrip handles booking and payment.
            </p>
            <nav aria-label="Legal">
              <Link prefetch={false} href="/terms">
                Terms and conditions
              </Link>
              <Link prefetch={false} href="/terms#cancellation">
                Cancellation and refund policy
              </Link>
            </nav>
            <BackToTop />
          </div>
        </div>
      </footer>
    </FooterVisibility>
  );
}

const DOTS: Array<[number, number]> = [
  [168, 118],
  [184, 118],
  [200, 118],
  [152, 134],
  [168, 134],
  [184, 134],
  [200, 134],
  [216, 134],
  [136, 150],
  [152, 150],
  [168, 150],
  [184, 150],
  [200, 150],
  [216, 150],
  [232, 150],
  [152, 166],
  [168, 166],
  [184, 166],
  [200, 166],
  [216, 166],
  [232, 166],
  [168, 182],
  [184, 182],
  [200, 182],
  [216, 182],
  [184, 198],
  [200, 198],
  [216, 198],
  [200, 214],
  [216, 214],
  [216, 230],
  [248, 198],
  [264, 214],
  [280, 230],
  [296, 246],
  [312, 262],
  [328, 278],
  [344, 246],
  [360, 230],
  [376, 214],
  [392, 198],
  [408, 182],
  [424, 166],
  [440, 150],
  [456, 150],
  [472, 166],
  [488, 182],
  [504, 198],
  [520, 182],
  [536, 166],
  [552, 150],
  [568, 150],
  [584, 166],
  [600, 182],
  [616, 198],
  [632, 214],
  [648, 198],
  [664, 182],
  [680, 166],
  [696, 150],
  [712, 150],
  [728, 166],
  [744, 182],
  [760, 198],
  [776, 182],
  [792, 166],
  [808, 150],
  [824, 150],
  [840, 166],
  [856, 182],
  [872, 198],
  [888, 214],
  [904, 198],
  [920, 182],
  [936, 166],
  [952, 166],
  [968, 182],
  [984, 198],
  [1000, 214],
  [1016, 198],
  [1032, 182],
  [700, 230],
  [716, 246],
  [732, 262],
  [748, 278],
  [764, 294],
  [780, 278],
  [796, 262],
  [812, 246],
  [828, 262],
  [844, 278],
  [860, 294],
  [876, 310],
  [892, 294],
  [908, 278],
  [520, 230],
  [536, 246],
  [552, 262],
  [568, 278],
  [584, 262],
  [600, 246],
  [248, 278],
  [264, 294],
  [280, 310],
  [296, 326],
  [312, 342],
  [328, 326],
  [344, 310],
  [360, 294],
  [376, 310],
  [392, 326],
  [408, 342],
  [424, 358],
  [440, 342],
  [456, 326],
  [980, 278],
  [996, 294],
  [1012, 310],
  [1028, 326],
  [1044, 310],
  [1060, 294],
];
