"use client";
import { useKeyboardSpace } from "@/features/form/keyboard";

import { useState } from "react";
import {
  ArrowLeftRight,
  Plane,
  CalendarDays,
  Moon,
  UserRound,
  Check,
  PlaneTakeoff,
  RefreshCw,
} from "lucide-react";
import { Scene } from "../form/scene";
import { airportPhoto, FlightArc } from "./flight-art";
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
  useKeyboardSpace();
  const [checked, setChecked] = useState(false);
  const errors = problems(value, options);
  const shown = checked ? errors : {};
  const round = value.journey === "round_trip";
  const edit = (fields: Partial<Search>) => change({ ...value, ...fields });
  const [reverse, flip] = useState(false);
  const nights =
    (Date.parse(value.return_date ?? "") - Date.parse(value.departure_date)) /
    86400000;
  const origin = options.airports.find((a) => a.code === value.origin);
  const destination = options.airports.find(
    (a) => a.code === value.destination,
  );
  const hero = airportPhoto(destination);
  return (
    <section className="flight-stage">
      {hero && <Scene name={hero} priority sizes="100vw" />}
      <header>
        <h1>
          <span>
            Americco Holidays
            <Plane aria-hidden="true" />
          </span>
          <span>
            {destination ? "Fly to " + destination.city : "Find flights"}
          </span>
        </h1>
      </header>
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
            requestAnimationFrame(() =>
              document.getElementById(first)?.focus(),
            );
            return;
          }
          submit({ ...value, return_date: round ? value.return_date : null });
        }}
      >
        <div className="flight-intro">
          <h2>Find flights</h2>
          <p>Explore sample flights. No live fares or bookings.</p>
        </div>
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
                  {journey === "one_way" ? (
                    <PlaneTakeoff size={19} />
                  ) : (
                    <RefreshCw size={18} />
                  )}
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
                <Check aria-hidden="true" size={21} />
                Non-stop only
              </label>
            )}
          </div>

          <div className="air-route" data-reverse={reverse}>
            {([origin, destination] as const).map((a, index) => {
              const photo = airportPhoto(a);
              return (
                <div className="air-port" key={index}>
                  {photo && (
                    <Scene name={photo} sizes="(max-width:767px) 55vw, 340px" />
                  )}
                  <AirportField
                    id={index ? "destination" : "origin"}
                    label={index ? "To" : "From"}
                    airports={options.airports}
                    code={index ? value.destination : value.origin}
                    change={(code) =>
                      edit(index ? { destination: code } : { origin: code })
                    }
                    problem={index ? shown.destination : shown.origin}
                  />
                  <div
                    className="airport-caption"
                    aria-hidden="true"
                    key={a?.code}
                  >
                    <b>{a?.code}</b>
                    <span>{a?.name}</span>
                  </div>
                </div>
              );
            })}
            <div className="air-bridge">
              <FlightArc key={value.origin + value.destination} />

              <button
                className="swap"
                type="button"
                aria-label="Swap departure and arrival airports"
                disabled={!value.origin || !value.destination}
                onClick={() => {
                  flip(!reverse);
                  edit({
                    origin: value.destination,
                    destination: value.origin,
                  });
                }}
              >
                <ArrowLeftRight size={18} />
              </button>
            </div>
          </div>
          <div className={round ? "air-controls" : "air-controls single-leg"}>
            <div>
              <CalendarDays />
              <DateField
                id="departure"
                label="Departure"
                value={value.departure_date}
                min={options.earliest_date}
                max={options.latest_date}
                change={(departure_date) => edit({ departure_date })}
                problem={shown.departure}
              />
            </div>
            {round && (
              <>
                <div className="air-nights" aria-live="polite">
                  <Moon />
                  <strong key={nights}>
                    {nights >= 0
                      ? nights + (nights === 1 ? " night" : " nights")
                      : "Add dates"}
                  </strong>
                </div>
                <div>
                  <CalendarDays />
                  <DateField
                    id="return"
                    label="Return"
                    value={value.return_date ?? ""}
                    min={value.departure_date || options.earliest_date}
                    max={options.latest_date}
                    change={(return_date) => edit({ return_date })}
                    problem={shown.return}
                  />
                </div>
              </>
            )}
            <div className="air-passengers">
              <UserRound />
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
            <button className="air-submit" type="submit" disabled={busy}>
              <Plane />
              {busy ? "Searching…" : "Search sample flights"}
            </button>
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
      </form>
    </section>
  );
}
