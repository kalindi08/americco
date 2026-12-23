import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "About",
  description:
    "Americco Holidays is a planning preview for flights and holidays. Booking and payment stay with FastMyTrip.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <Shell skip="Skip to about">
      <CompanyHero
        title="About Americco Holidays"
        lede="A planning preview for flights, destinations and sample holidays. Nothing is booked on this site."
        photo="vietnam"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="story-layout">
          <section className="detail-section" aria-labelledby="story">
            <h2 id="story">What this site does</h2>
            <p>
              Americco Holidays helps you explore destinations and review sample
              holiday ideas. FastMyTrip remains responsible for booking and
              payment. Company history, licences and commercial claims stay
              unpublished until the owner supplies verified documents.
            </p>
            <h2>How planning works</h2>
            <p>
              Browse destinations, open a sample itinerary, or request a quote
              when no verified package is listed. Destination pages stay marked
              as drafts until an editor checks the facts.
            </p>
          </section>
          <aside className="detail-card">
            <h2>Start planning</h2>
            <p>
              Use the directory to find a country, then customize a holiday if
              no confirmed package is published.
            </p>
            <Link href="/destinations" prefetch={false} className="text-action">
              Explore destinations <ArrowRight size={18} />
            </Link>
            <Link href="/customize" prefetch={false} className="quote-primary">
              Customize a holiday <ArrowRight size={18} />
            </Link>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
