import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Help",
  description:
    "Answers about destination drafts, sample holidays, flight search and booking in the Americco Holidays preview.",
  path: "/help",
});

const faqs = [
  {
    group: "planning",
    question: "What should I include in a trip request?",
    answer:
      "Choose a destination, then add your departure city, dates and group size. Use the notes for room preferences, an accessible route or a special occasion.",
  },
  {
    group: "holidays",
    question: "What does the price per person cover?",
    answer:
      "Indicative prices come from comparable trips. Check the trip length and price date on the itinerary page. Room sharing, flights, taxes and transfers may differ, so ask for a quote for your dates.",
  },
  {
    group: "planning",
    question: "Can I plan a trip with flexible dates?",
    answer:
      "Yes. Choose Dates are flexible in the holiday form and mention the month and number of nights you have in mind.",
  },
  {
    group: "booking",
    question: "Can I book a holiday on this site?",
    answer:
      "No. This preview does not take payments or make reservations. FastMyTrip remains responsible for booking and payment once that handoff is approved.",
  },
  {
    group: "destinations",
    question: "Why do destination pages say Draft for review?",
    answer:
      "Country, city and attraction pages are published for review. Facts have not been checked by an editor yet. Confirm details with official sources before you travel.",
  },
  {
    group: "holidays",
    question: "Why are some holidays labelled as samples?",
    answer:
      "Sample itineraries show a possible route. Comparison prices are indicative and availability still needs confirmation.",
  },
  {
    group: "holidays",
    question: "What if a country has no package?",
    answer:
      "Choose Customize a holiday and tell us the stops you have in mind, your preferred dates and the pace you like.",
  },
  {
    group: "offices",
    question: "Where are the office addresses?",
    answer:
      "FastMyTrip branch countries are listed on Our offices. Street addresses, phone numbers and hours stay unpublished until the owner verifies them.",
  },
] as const;

const groups = [
  ["booking", "Booking"],
  ["destinations", "Destinations"],
  ["holidays", "Holiday packages"],
  ["offices", "Offices"],
  ["planning", "Planning"],
] as const;

export default async function HelpPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const topic = groups.find(([slug]) => slug === params.topic)?.[0] ?? "";
  const enquiries = process.env.ENQUIRIES === "enabled";
  const visible = faqs.filter((item) => {
    const haystack = `${item.question} ${item.answer}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query.toLowerCase());
    const matchesTopic = !topic || item.group === topic;
    return matchesQuery && matchesTopic;
  });
  return (
    <Shell skip="Skip to help">
      <CompanyHero
        title="Help"
        lede="Find answers about itineraries, prices and planning your trip."
        photo="japan"
      >
        <form className="help-search" action="/help" method="get">
          <label htmlFor="help-q">Search help</label>
          <input
            id="help-q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Try flights, prices or dates"
          />
          <button type="submit" className="quote-primary">
            Search
          </button>
        </form>
      </CompanyHero>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="help-layout">
          <nav aria-labelledby="help-topics">
            <h2 id="help-topics">Browse by topic</h2>
            <ul className="category-list">
              {groups.map(([slug, name]) => (
                <li key={slug}>
                  <Link
                    href={"/help?topic=" + slug + "#faqs"}
                    aria-current={topic === slug ? "page" : undefined}
                    prefetch={false}
                  >
                    {name}
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section className="detail-section" aria-labelledby="faqs">
            <h2 id="faqs">
              {topic
                ? groups.find((group) => group[0] === topic)?.[1]
                : query
                  ? "Search results"
                  : "Questions"}
            </h2>
            {(topic || query) && visible.length > 0 && (
              <Link href="/help#faqs" className="text-action" prefetch={false}>
                All questions
              </Link>
            )}
            {visible.length ? (
              <div className="faq-list help-faq">
                {visible.map((item) => (
                  <details key={item.question}>
                    <summary>
                      {item.question}
                      <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            ) : (
              <div className="catalog-notice">
                <p>No help answers match that search</p>
                <Link href="/help" prefetch={false} className="text-action">
                  Clear search
                </Link>
              </div>
            )}
            <div className="quote-invite">
              <h2>Still need help?</h2>
              <p>
                {enquiries
                  ? process.env.APP_ENV === "production"
                    ? "Send your question to our travel team and choose how you would like us to reply."
                    : "Try the enquiry form with sample details. Requests stay in this preview and no messages are sent."
                  : "Use the quote page for a destination. This preview does not collect contact details while enquiries are switched off."}
              </p>
              <div className="quote-actions">
                <Link
                  href="/contact"
                  prefetch={false}
                  className="quote-primary"
                >
                  Contact <ArrowRight size={18} />
                </Link>
                <Link
                  href="/customize"
                  prefetch={false}
                  className="text-action"
                >
                  Customize a holiday <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Shell>
  );
}
