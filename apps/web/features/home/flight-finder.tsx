"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowLeftRight, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  airport,
  airports,
  cabins,
  check,
  describe,
  kinds,
  legsFor,
  limits,
  localToday,
  partyLabel,
  planned,
  shift,
  travellers,
  withKind,
  type Code,
  type Leg,
  type Party,
  type Trip,
} from "./flights";

const groups = [
  ["India", "Airports in India"],
  ["Abroad", "International airports"],
] as const;
const people = [
  ["adults", "Adults", "12 years and over"],
  ["children", "Children", "2 to 11 years"],
  ["infants", "Infants", "Under 2, on a lap"],
] as const;

function focus(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

function Cell({
  label,
  htmlFor,
  invalid,
  className = "",
  children,
}: {
  label: string;
  htmlFor?: string;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`trip-cell ${className}`}
      data-invalid={invalid || undefined}
    >
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}

function Place({
  id,
  label,
  value,
  problem,
  change,
}: {
  id: string;
  label: string;
  value: Code;
  problem?: string;
  change: (code: Code) => void;
}) {
  const place = airport(value);
  return (
    <Cell label={label} htmlFor={id} invalid={!!problem}>
      <span className="trip-value" aria-hidden="true">
        {place.city}
      </span>
      <span className="trip-detail" aria-hidden="true">
        {place.code}, {place.name}
      </span>
      <select
        id={id}
        value={value}
        aria-invalid={!!problem || undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        onChange={(e) => change(e.target.value as Code)}
      >
        {groups.map(([region, name]) => (
          <optgroup key={region} label={name}>
            {airports
              .filter((item) => item.region === region)
              .map((item) => (
                <option key={item.code} value={item.code}>
                  {item.city} ({item.code}), {item.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </Cell>
  );
}

function When({
  id,
  label,
  value,
  min,
  problem,
  change,
}: {
  id: string;
  label: string;
  value: string;
  min: string;
  problem?: string;
  change: (date: string) => void;
}) {
  const date = value ? describe(value) : null;
  return (
    <Cell label={label} htmlFor={id} invalid={!!problem} className="trip-date">
      {date ? (
        <>
          <span className="trip-value" aria-hidden="true">
            {date.day} <small>{date.month}</small>
          </span>
          <span className="trip-detail" aria-hidden="true">
            {date.weekday}
          </span>
        </>
      ) : (
        <span className="trip-value trip-empty" aria-hidden="true">
          Add date
        </span>
      )}
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        aria-invalid={!!problem || undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        onChange={(e) => change(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {
            // Older engines keep the native date field.
          }
        }}
      />
    </Cell>
  );
}

function Counter({
  name,
  hint,
  value,
  less,
  more,
  change,
}: {
  name: string;
  hint: string;
  value: number;
  less: boolean;
  more: boolean;
  change: (value: number) => void;
}) {
  const noun = name.toLowerCase();
  return (
    <div className="counter">
      <p>
        <b>{name}</b>
        <span>{hint}</span>
      </p>
      <div>
        <button
          type="button"
          className="icon-control"
          aria-label={`Fewer ${noun}`}
          disabled={!less}
          onClick={() => change(value - 1)}
        >
          <Minus size={18} />
        </button>
        <output aria-live="polite" aria-label={`${value} ${noun}`}>
          {value}
        </output>
        <button
          type="button"
          className="icon-control"
          aria-label={`More ${noun}`}
          disabled={!more}
          onClick={() => change(value + 1)}
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}

export function FlightFinder({
  today,
  explore,
}: {
  today: string;
  explore: (place: string) => void;
}) {
  const [trip, setTrip] = useState<Trip>(() => planned(today));
  const [checkedOn, setCheckedOn] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"party" | "review" | null>(null);
  const after = useRef<string | null>(null);
  const problems = checkedOn ? check(trip, checkedOn) : {};
  const shown = Object.entries(problems);
  const legs = legsFor(trip);
  const multi = trip.kind === "multi";
  const first = trip.legs[0]!;
  const last = legs[legs.length - 1]!;
  const suggestion = airport(last.to);
  const place = "place" in suggestion ? suggestion.place : null;

  function leg(index: number, change: Partial<Leg>) {
    setTrip((current) => ({
      ...current,
      legs: current.legs.map((item, i) =>
        i === index ? { ...item, ...change } : item,
      ),
    }));
  }
  function party(key: keyof Party, value: number) {
    setTrip((current) => ({
      ...current,
      party: { ...current.party, [key]: value },
    }));
  }
  function submit() {
    const day = localToday();
    const found = Object.keys(check(trip, day));
    setCheckedOn(day);
    if (found[0]) focus(found[0]);
    else setDialog("review");
  }
  function restore() {
    const target = after.current;
    after.current = null;
    if (target === "explore" && place) explore(place);
    else if (target === "edit") focus("leg-0-from");
    else if (target === "party") focus("party");
    else focus("review-trip");
  }
  const { adults, infants } = trip.party;
  const room = travellers(trip.party) < limits.travellers;

  return (
    <form
      id="flight-search"
      aria-label="Plan a flight"
      className="flight-search"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <fieldset className="trip-kind">
        <legend className="sr-only">Trip type</legend>
        {kinds.map(([kind, name]) => (
          <label key={kind}>
            <input
              type="radio"
              name="trip-kind"
              value={kind}
              checked={trip.kind === kind}
              onChange={() => setTrip((current) => withKind(current, kind))}
            />
            {name}
          </label>
        ))}
      </fieldset>
      {legs.map((item, i) => (
        <div key={i} className={multi ? "trip-row multi" : "trip-row"}>
          <div className="trip-route">
            <Place
              id={`leg-${i}-from`}
              label={multi ? `Flight ${i + 1} from` : "From"}
              value={item.from}
              problem={problems[`leg-${i}-from`]}
              change={(from) => leg(i, { from })}
            />
            <button
              type="button"
              className="swap"
              aria-label={
                multi
                  ? `Swap cities for flight ${i + 1}`
                  : "Swap departure and arrival cities"
              }
              onClick={() => leg(i, { from: item.to, to: item.from })}
            >
              <ArrowLeftRight size={17} />
            </button>
            <Place
              id={`leg-${i}-to`}
              label={multi ? `Flight ${i + 1} to` : "To"}
              value={item.to}
              problem={problems[`leg-${i}-to`]}
              change={(to) => leg(i, { to })}
            />
          </div>
          <When
            id={`leg-${i}-date`}
            label={multi ? "Date" : "Departure"}
            value={item.date}
            min={i > 0 ? (trip.legs[i - 1]?.date ?? today) : today}
            problem={problems[`leg-${i}-date`]}
            change={(date) => leg(i, { date })}
          />
          {i === 0 &&
            !multi &&
            (trip.kind === "round" ? (
              <When
                id="back"
                label="Return"
                value={trip.back}
                min={first.date || today}
                problem={problems.back}
                change={(back) => setTrip((current) => ({ ...current, back }))}
              />
            ) : (
              <div className="trip-cell trip-date">
                <span className="trip-label" aria-hidden="true">
                  Return
                </span>
                <button
                  type="button"
                  className="add-return"
                  onClick={() => {
                    setTrip((current) => ({
                      ...current,
                      kind: "round",
                      back: current.back || shift(first.date || today, 6),
                    }));
                    focus("back");
                  }}
                >
                  Add a return
                </button>
              </div>
            ))}
          {i === 0 ? (
            <div
              className="trip-cell trip-party"
              data-invalid={problems.party ? true : undefined}
            >
              <button
                id="party"
                type="button"
                aria-haspopup="dialog"
                aria-describedby={
                  problems.party ? "party-who party-problem" : "party-who"
                }
                onClick={() => {
                  after.current = "party";
                  setDialog("party");
                }}
              >
                <span className="trip-label">Travellers &amp; class</span>
                <span className="trip-value">
                  {travellers(trip.party)}{" "}
                  <small>
                    {travellers(trip.party) === 1 ? "Traveller" : "Travellers"}
                  </small>
                </span>
                <span className="trip-detail">{trip.cabin}</span>
              </button>
              <span id="party-who" className="sr-only">
                {partyLabel(trip.party)}
              </span>
            </div>
          ) : (
            <div className="trip-cell trip-remove">
              {legs.length > 2 && (
                <button
                  type="button"
                  className="text-action"
                  onClick={() => {
                    setTrip((current) => ({
                      ...current,
                      legs: current.legs.filter((_, n) => n !== i),
                    }));
                    focus(`leg-${i - 1}-from`);
                  }}
                >
                  <Trash2 size={17} />
                  Remove flight {i + 1}
                </button>
              )}
            </div>
          )}
        </div>
      ))}
      {multi && legs.length < limits.legs && (
        <button
          type="button"
          className="text-action add-flight"
          onClick={() => {
            setTrip((current) => {
              const end = current.legs[current.legs.length - 1]!;
              return {
                ...current,
                legs: [
                  ...current.legs,
                  {
                    from: end.to,
                    to: end.to === "DEL" ? "BOM" : "DEL",
                    date: end.date ? shift(end.date, 3) : "",
                  },
                ],
              };
            });
            focus(`leg-${legs.length}-from`);
          }}
        >
          <Plus size={17} />
          Add another flight
        </button>
      )}
      <div className="trip-problems" aria-live="polite">
        {shown.length > 0 && (
          <ul>
            {shown.map(([key, text]) => (
              <li key={key} id={`${key}-problem`}>
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button id="review-trip" type="submit" className="panel-action">
        Review trip
      </Button>

      {dialog === "party" && (
        <Dialog
          title="Travellers and class"
          description={`Up to ${limits.travellers} travellers. Each infant travels with an adult.`}
          onDismiss={() => setDialog(null)}
          onRestore={restore}
        >
          <div className="counters">
            {people.map(([key, name, hint]) => {
              const value = trip.party[key];
              const less =
                key === "adults" ? value > Math.max(1, infants) : value > 0;
              const more = room && (key !== "infants" || infants < adults);
              return (
                <Counter
                  key={key}
                  name={name}
                  hint={hint}
                  value={value}
                  less={less}
                  more={more}
                  change={(n) => party(key, n)}
                />
              );
            })}
          </div>
          <fieldset className="cabin-choice">
            <legend>Cabin class</legend>
            {cabins.map((cabin) => (
              <label key={cabin}>
                <input
                  type="radio"
                  name="cabin"
                  value={cabin}
                  checked={trip.cabin === cabin}
                  onChange={() => setTrip((current) => ({ ...current, cabin }))}
                />
                {cabin}
              </label>
            ))}
          </fieldset>
          <Button
            type="button"
            className="mt-6 w-full"
            onClick={() => setDialog(null)}
          >
            Done
          </Button>
        </Dialog>
      )}
      {dialog === "review" && (
        <Dialog
          title="Review your trip"
          description="This is a planning preview. Fares and seats aren’t shown, and nothing has been booked."
          onDismiss={() => setDialog(null)}
          onRestore={restore}
        >
          <ol className="trip-summary">
            {legs.map((item, i) => {
              const from = airport(item.from);
              const to = airport(item.to);
              return (
                <li key={i}>
                  <b>
                    {from.city} <span aria-hidden="true">→</span>
                    <span className="sr-only">to</span> {to.city}
                  </b>
                  <span>
                    {from.code} to {to.code} · {describe(item.date).full}
                  </span>
                </li>
              );
            })}
            {trip.kind === "round" && (
              <li>
                <b>
                  {airport(first.to).city} <span aria-hidden="true">→</span>
                  <span className="sr-only">to</span> {airport(first.from).city}
                </b>
                <span>
                  {first.to} to {first.from} · {describe(trip.back).full}
                </span>
              </li>
            )}
          </ol>
          <p className="trip-who">
            {partyLabel(trip.party)} · {trip.cabin}
          </p>
          {place && (
            <button
              type="button"
              className="text-action"
              onClick={() => {
                after.current = "explore";
                setDialog(null);
              }}
            >
              See sample holidays in {place}
            </button>
          )}
          <div className="dialog-actions">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                after.current = "edit";
                setDialog(null);
              }}
            >
              Edit trip
            </Button>
            <Button type="button" onClick={() => setDialog(null)}>
              Done
            </Button>
          </div>
        </Dialog>
      )}
    </form>
  );
}
