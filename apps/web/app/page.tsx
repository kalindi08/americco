import { connection } from "next/server";
import Link from "next/link";
import { Plus } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import "@fontsource-variable/newsreader/standard-italic.css";
import { Explorer } from "@/features/home/explorer";
import "./home.css";

export const metadata = {
  title: "Plan flights and holidays | Americco Holidays — Design preview",
  description:
    "Review a flight plan or explore sample holidays in the local Americco Holidays preview. No live fares or bookings.",
};

function Brand() {
  return (
    <span className="wordmark">
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="35" cy="11" r="6" fill="var(--sun)" />
        <path fill="var(--accent)" d="M2 41 21 5l5 10-14 26z" />
        <path
          fill="currentColor"
          d="M17 41Q26 27 46 39L29 20l-5 9 7 4q-10-1-14 8"
        />
      </svg>
      <span>
        Americco <span>Holidays</span>
      </span>
    </span>
  );
}

const guide = [
  [
    "Where should I start?",
    "Choose Flights to plan a route and review your dates, or Holidays to find a sample itinerary by destination, travel style and duration. You can switch tabs without losing your edits.",
  ],
  [
    "How do I compare holidays?",
    "Use the heart to build a shortlist, then open Saved. Select an itinerary to see its suggested route and duration. The list clears when you leave or refresh the page.",
  ],
  [
    "Can I book these trips?",
    "These are sample itineraries. Booking and payment are disabled in this preview. The proposed booking flow would take you to FastMyTrip after you review your trip.",
  ],
];

export default async function Home() {
  await connection();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div id="home" className="homepage" tabIndex={-1}>
      <Explorer brand={<Brand />} today={today} />
      <section className="guide" aria-labelledby="guide">
        <div className="container-page">
          <h2 id="guide" tabIndex={-1}>
            Travel guide
          </h2>
          <div>
            {guide.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={19} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <footer className="container-page home-footer">
        <Brand />
        <p>Local design preview · Sample itineraries only · Booking disabled</p>
        <Link prefetch={false} href="/foundation">
          Connection check
        </Link>
      </footer>
    </div>
  );
}
