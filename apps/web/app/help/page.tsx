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
      "The current itineraries are labelled samples. They have no live prices or availability.",
  },
  {
    group: "holidays",
    question: "What if a country has no package?",
    answer:
      "Use Customize your holiday or Request a quote. Those pages do not invent prices, hotels or inclusions.",
  },
  {
    group: "offices",
    question: "Where are the office addresses?",
    answer:
      "FastMyTrip branch countries are listed on Our offices. Street addresses, phone numbers and hours stay unpublished until the owner verifies them.",
  },
] as const;

const groups = [
  ["booking", "Booking", "/help?topic=booking"],
  ["destinations", "Destinations", "/destinations"],
  ["holidays", "Holiday packages", "/holidays"],
  ["offices", "Offices", "/our-offices"],
  ["planning", "Planning", "/customize"],
] as const;

export default async function HelpPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const topic = typeof params.topic === "string" ? params.topic : "";
  const enquiries = process.env.ENQUIRIES === "enabled";
  const visible = faqs.filter((item) => {
    const haystack = `${item.question} ${item.answer}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query.toLowerCase());
    const matchesTopic = !topic || topic === "planning" || item.group === topic;
    return matchesQuery && matchesTopic;
  });
  return (
    <Shell skip="Skip to help">
      <CompanyHero
        title="Help"
        lede="Practical answers for this planning preview. Visa and entry advice is not published here."
        photo="japan"
      >
        <form className="help-search" action="/help" method="get">
          <label htmlFor="help-q">Search help</label>
          <input
            id="help-q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search help"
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
              {groups.map(([slug, name, href]) => (
                <li key={slug}>
                  <Link href={href} prefetch={false}>
                    {name}
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section className="detail-section" aria-labelledby="faqs">
            <h2 id="faqs">Questions</h2>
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
                  ? "Use the quote page for a destination. Holiday quote storage is not a separate approved form yet."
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
