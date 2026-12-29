import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CountryFlag } from "../offices/flag";
import { flagIsoFromSlug } from "../offices/flag-iso";
import type { PresenceCard } from "./nav";

export function FooterPresence({ cards }: { cards: PresenceCard[] }) {
  if (!cards.length) return null;
  return (
    <section
      className="footer-presence"
      aria-labelledby="footer-presence-title"
    >
      <p className="footer-kicker" id="footer-presence-title">
        Americco Holidays global presence
      </p>
      <ul className="footer-presence-track">
        {cards.map((card) => (
          <li key={card.slug}>
            <Link
              prefetch={false}
              href={card.href}
              className="footer-presence-link"
            >
              <CountryFlag iso2={flagIsoFromSlug(card.slug)} />
              {card.name}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
