"use client";

import { useState } from "react";
import { ArrowLeftRight, Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AirportField } from "./airport-field";
import { DateField, TravellerField } from "./fields";
import {
  cabinNames,
  journeyNames,
  problems,
  type Options,
  type Search,
} from "./search";

export function FlightSearchForm({
  options,
  value,
  change,
  submit,
  busy,
}: {
  options: Options;
  value: Search;
  change: (value: Search) => void;
  submit: (value: Search) => void;
  busy: boolean;
}) {
  const [checked, setChecked] = useState(false);
  const errors = problems(value, options);
  const shown = checked ? errors : {};
  const round = value.journey === "round_trip";
  const edit = (fields: Partial<Search>) => change({ ...value, ...fields });
  return (
    <form
      id="discovery-search"
      className="search-panel"
      aria-label="Search sample flights"
      aria-busy={busy}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (busy) return;
        setChecked(true);
        const first = Object.keys(errors)[0];
        if (first) {
          requestAnimationFrame(() => document.getElementById(first)?.focus());
          return;
        }
        submit({ ...value, return_date: round ? value.return_date : null });
      }}
    >
      <fieldset disabled={busy}>
        <legend className="sr-only">Flight details</legend>
        <div className="discovery-tools">
          <fieldset className="trip-kind">
            <legend className="sr-only">Trip type</legend>
            {options.journeys.map((journey, i) => (
              <label key={journey}>
                <input
                  type="radio"
                  id={i === 0 ? "journey" : undefined}
                  name="journey"
                  value={journey}
                  checked={journey === value.journey}
                  onChange={() => edit({ journey })}
                />
                {journeyNames[journey]}
              </label>
            ))}
          </fieldset>
          {options.direct_only && (
            <label className="direct-choice">
              <input
                id="direct"
                type="checkbox"
                checked={value.direct_only}
                onChange={(event) =>
                  edit({ direct_only: event.target.checked })
                }
              />
              Direct flights only
            </label>
          )}
        </div>
        <div className={round ? "trip-row" : "trip-row outbound-only"}>
          <div className="trip-route">
            <AirportField
              id="origin"
              label="From"
              airports={options.airports}
              code={value.origin}
              change={(origin) => edit({ origin })}
              problem={shown.origin}
            />
            <button
              className="swap"
              type="button"
              aria-label="Swap departure and arrival airports"
              disabled={!value.origin || !value.destination}
              onClick={() =>
                edit({ origin: value.destination, destination: value.origin })
              }
            >
              <ArrowLeftRight size={18} />
            </button>
            <AirportField
              id="destination"
              label="To"
              airports={options.airports}
              code={value.destination}
              change={(destination) => edit({ destination })}
              problem={shown.destination}
            />
          </div>
          <DateField
            id="departure"
            label="Departure"
            value={value.departure_date}
            min={options.earliest_date}
            max={options.latest_date}
            change={(departure_date) => edit({ departure_date })}
            problem={shown.departure}
          />
          {round && (
            <DateField
              id="return"
              label="Return"
              value={value.return_date ?? ""}
              min={value.departure_date || options.earliest_date}
              max={options.latest_date}
              change={(return_date) => edit({ return_date })}
              problem={shown.return}
            />
          )}
          <TravellerField
            party={value.passengers}
            cabin={value.cabin}
            cabins={options.cabins}
            label={(cabin) => cabinNames[cabin]}
            change={(passengers, cabin) => edit({ passengers, cabin })}
            max={options.max_travellers}
            allowChildren={options.children}
            allowInfants={options.infants}
            problem={shown.party}
          />
        </div>
      </fieldset>
      <div className="trip-problems" aria-live="polite">
        {Object.keys(shown).length > 0 && (
          <ul>
            {Object.entries(shown).map(([id, problem]) => (
              <li key={id} id={`${id}-problem`}>
                {problem}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button className="panel-action" type="submit" disabled={busy}>
        <SearchIcon size={18} />
        {busy ? "Searching…" : "Search sample flights"}
      </Button>
    </form>
  );
}
