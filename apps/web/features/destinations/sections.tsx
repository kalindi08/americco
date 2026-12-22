import Link from "next/link";
import { ArrowRight, Plane, Plus } from "lucide-react";
import {
  checkedOn,
  flightHref,
  sectionNames,
  type Airport,
  type Faq,
  type Guide,
  type Itinerary,
  type Office,
  type Reference,
} from "./model";

function Paragraphs({ text }: { text: string }) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph, index) => <p key={index}>{paragraph.trim()}</p>);
}

export function Story({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="place-story">
      <Paragraphs text={text} />
    </div>
  );
}

export function Guides({ guides }: { guides: Guide[] }) {
  return guides.map((guide) => {
    const id = `guide-${guide.section}`;
    return (
      <section
        key={guide.section}
        className="detail-section"
        aria-labelledby={id}
      >
        <h2 id={id}>{guide.heading ?? sectionNames[guide.section]}</h2>
        {guide.section === "visa" && guide.audience && (
          <p className="guide-audience">For {guide.audience}</p>
        )}
        <div className="place-story">
          <Paragraphs text={guide.body} />
        </div>
        {guide.section === "visa" && (
          <p className="guide-caution">
            Entry rules depend on your passport and can change at short notice.
            This is guidance, not a guarantee of eligibility. Check the official
            sources below before you book.
          </p>
        )}
        {guide.last_verified_at && (
          <p className="guide-checked">
            Checked {checkedOn(guide.last_verified_at)}
          </p>
        )}
      </section>
    );
  });
}

// Shown in place of an empty body, so a stub page still says what exists and where to go.
export function NoGuide({
  name,
  back,
}: {
  name: string;
  back: { name: string; path: string };
}) {
  return (
    <div className="catalog-notice">
      <p>There is no guide to {name} yet.</p>
      <Link href={back.path} prefetch={false} className="text-action">
        More about {back.name}
      </Link>
    </div>
  );
}

export function Itineraries({ list }: { list: Itinerary[] }) {
  if (!list.length) return null;
  return (
    <section className="detail-section" aria-labelledby="itineraries">
      <h2 id="itineraries">Suggested itineraries</h2>
      {list.map((plan) => (
        <article key={plan.slug} className="itinerary">
          <h3>
            {plan.title}
            <span>{plan.duration_days} days</span>
          </h3>
          <p>{plan.summary}</p>
          {plan.days.length > 0 && (
            <ol className="route-stops">
              {plan.days.map((day) => (
                <li key={day.day}>
                  <span className="route-day">Day {day.day}</span>
                  <b>{day.title}</b>
                  {day.description && <p>{day.description}</p>}
                </li>
              ))}
            </ol>
          )}
        </article>
      ))}
    </section>
  );
}

export function Faqs({ list }: { list: Faq[] }) {
  if (!list.length) return null;
  return (
    <section className="detail-section" aria-labelledby="faqs">
      <h2 id="faqs">Questions</h2>
      <div className="faq-list">
        {list.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <Plus size={18} aria-hidden="true" />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

const zone = (value: string) =>
  value.split("/").slice(1).join(" / ").replaceAll("_", " ");

export function Facts({
  rows,
}: {
  rows: [string, string | null | undefined][];
}) {
  const shown = rows.filter((row): row is [string, string] => !!row[1]);
  if (!shown.length) return null;
  return (
    <section aria-labelledby="facts">
      <h2 id="facts">At a glance</h2>
      <dl className="detail-terms">
        {shown.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function timeZones(zones: string[]) {
  return zones.map(zone).join(", ");
}

export function Airports({ list }: { list: Airport[] }) {
  if (!list.length) return null;
  const bookable = list.some((airport) => airport.flights);
  return (
    <section aria-labelledby="airports">
      <h2 id="airports">
        {list.length === 1 ? "Main airport" : "Arrival airports"}
      </h2>
      <ul className="airport-list">
        {list.map((airport) => (
          <li key={airport.iata}>
            <span className="airport-code">{airport.iata}</span>
            <span className="airport-name">
              {airport.city ?? airport.name}
              {airport.city && <small>{airport.name}</small>}
            </span>
            {airport.flights && (
              <Link
                href={flightHref(airport.iata)}
                prefetch={false}
                className="airport-action"
                aria-label={`Search flights to ${airport.city ?? airport.name} (${airport.iata})`}
              >
                <Plane size={16} aria-hidden="true" />
                Search flights
              </Link>
            )}
          </li>
        ))}
      </ul>
      {bookable && (
        <p className="side-note">
          Opens the flight search with this airport as your destination. Nothing
          is booked.
        </p>
      )}
    </section>
  );
}

export function Offices({
  list,
  country,
}: {
  list: Office[];
  country: string;
}) {
  if (!list.length) return null;
  const verified = list.filter((office) => office.contact_verified_at);
  return (
    <section aria-labelledby="branch">
      <h2 id="branch">FastMyTrip in {country}</h2>
      <p>
        FastMyTrip, the booking partner of Americco Holidays, has a branch here.
        {verified.length === 0 && " Contact details will appear once verified."}
      </p>
      {verified.map((office) => (
        <address
          key={office.iso2 + (office.city ?? "")}
          className="office-contact"
        >
          {office.name && <b>{office.name}</b>}
          {office.address && <span>{office.address}</span>}
          {office.phone && (
            <a href={`tel:${office.phone.replace(/[^\d+]/g, "")}`}>
              {office.phone}
            </a>
          )}
          {office.email && (
            <a href={`mailto:${office.email}`}>{office.email}</a>
          )}
          {office.hours && <span>{office.hours}</span>}
        </address>
      ))}
      <Link href="/our-offices" prefetch={false} className="text-action">
        All branch countries
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}

const kindNames: Record<string, string> = {
  official_tourism: "Official tourism board",
  government: "Government",
  immigration: "Immigration authority",
  attraction: "Official site",
  open_data: "Reference dataset",
  owner: "Confirmed by Americco Holidays",
};

export function Sources({ list }: { list: Reference[] }) {
  if (!list.length) return null;
  return (
    <section className="detail-section sources" aria-labelledby="sources">
      <h2 id="sources">Sources</h2>
      <ul>
        {list.map((source) => (
          <li key={source.organization + (source.url ?? "")}>
            {source.url ? (
              <a href={source.url} rel="noopener noreferrer" target="_blank">
                {source.title ?? source.organization}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <span>{source.title ?? source.organization}</span>
            )}
            <small>
              {source.organization} · {kindNames[source.kind] ?? source.kind} ·
              Checked {checkedOn(source.checked_on)}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}
