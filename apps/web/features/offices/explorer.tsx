"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CountryFlag } from "./flag";
import { OfficeMap } from "./map";
import { officeSlug } from "./paths";
import type { Office } from "../destinations/model";

export function OfficeExplorer({ offices }: { offices: Office[] }) {
  const [selected, setSelected] = useState(offices[0]?.iso2 ?? "");
  const current =
    offices.find((office) => office.iso2 === selected) ?? offices[0];
  return (
    <div className="office-explorer">
      <ol className="office-country-list">
        {offices.map((office) => {
          const slug = officeSlug(office.path);
          const active = office.iso2 === current?.iso2;
          return (
            <li key={office.iso2}>
              <button
                type="button"
                className={
                  active ? "office-country is-selected" : "office-country"
                }
                aria-pressed={active}
                onClick={() => setSelected(office.iso2)}
              >
                <span className="office-country-name">
                  <CountryFlag iso2={office.iso2} />
                  {office.country}
                </span>
                <span>{office.city ?? "City to be confirmed"}</span>
              </button>
              <p className="office-pending">
                {office.contact_verified_at
                  ? "Verified contact details are listed on the office page."
                  : "Address and contact details to be confirmed"}
              </p>
              <Link
                href={slug ? `/our-offices/${slug}` : "/our-offices"}
                prefetch={false}
                className="text-action"
              >
                Explore office
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="office-stage">
        <OfficeMap selected={current?.iso2} onSelect={setSelected} />
        {current && (
          <aside
            key={current.iso2}
            className="office-panel motion-fade-up is-in"
            aria-live="polite"
          >
            <p className="office-panel-kicker">FastMyTrip branch country</p>
            <h2>
              <CountryFlag iso2={current.iso2} />
              {current.country}
            </h2>
            <dl className="office-facts">
              <div>
                <dt>City</dt>
                <dd>{current.city ?? "To be confirmed"}</dd>
              </div>
              <div>
                <dt>Address and contact</dt>
                <dd>
                  {current.contact_verified_at
                    ? [
                        current.address,
                        current.phone,
                        current.email,
                        current.hours,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : "To be confirmed"}
                </dd>
              </div>
            </dl>
            <p>
              This page does not publish an unverified street address, phone
              number or staff list. Landmark photographs are destination images,
              not FastMyTrip premises.
            </p>
            <div className="quote-actions">
              <Link
                href={
                  officeSlug(current.path)
                    ? `/our-offices/${officeSlug(current.path)}`
                    : "/our-offices"
                }
                prefetch={false}
                className="quote-primary"
              >
                Open {current.country} <ArrowRight size={18} />
              </Link>
              {current.path && (
                <Link
                  href={current.path}
                  prefetch={false}
                  className="text-action"
                >
                  About {current.country}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
