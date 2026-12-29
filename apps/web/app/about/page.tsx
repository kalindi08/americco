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
        lede="From a first idea to a day-by-day route, plan your trip with Americco Holidays."
        photo="vietnam"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="about-editorial">
          <section className="detail-section" aria-labelledby="story">
            <h2 id="story">How we help you plan</h2>
            <p>
              Compare routes, choose how long to spend in each place and see
              what a similar trip might cost. Bring those choices together in a
              request for a personal itinerary.
            </p>
          </section>
          <ol className="about-steps">
            <li>
              <span>01</span>
              <h3>Choose a place</h3>
              <p>
                Explore the coast, the mountains or a city you’d like to get to
                know. Check the stops on each route before deciding how many
                days to set aside.
              </p>
            </li>
            <li>
              <span>02</span>
              <h3>Ask for a plan</h3>
              <p>
                Request a quote or customize a holiday when no verified package
                is listed. Check prices and availability before making travel
                plans.
              </p>
            </li>
            <li>
              <span>03</span>
              <h3>Check before booking</h3>
              <p>
                This preview does not take payments or make reservations.
                FastMyTrip remains the booking partner once that handoff is
                approved.
              </p>
            </li>
          </ol>
          <aside className="detail-card">
            <h2>Start planning</h2>
            <p>
              Choose a destination or tell us about a trip you’d like to make.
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
