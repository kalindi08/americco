import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "../home/photography";

export function FooterCta() {
  return (
    <section className="footer-cta" aria-labelledby="footer-cta-title">
      <div className="footer-cta-grid">
        <div className="footer-cta-copy">
          <h2 id="footer-cta-title">Your next journey starts here</h2>
          <p>
            Share a destination, dates or a rough idea. Planning stays on this
            site. Booking and payment stay with FastMyTrip.
          </p>
          <Link
            prefetch={false}
            href="/customize"
            className="footer-cta-action"
          >
            Plan your journey
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="footer-cta-photo">
          <Photo name="thailand" lazy decorative />
        </div>
      </div>
    </section>
  );
}
