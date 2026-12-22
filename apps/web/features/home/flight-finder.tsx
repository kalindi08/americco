"use client";

import { useRef, useState } from "react";
import { ArrowLeftRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AskExpert, askDescription, askTitle } from "../enquiry/ask-expert";
import { EnquiryForm } from "../enquiry/enquiry-form";
import { flightEnquiry } from "../enquiry/model";
import { DateField, TravellerField } from "../flights/fields";
import { RouteLine } from "../flights/route-line";
import { PlaceField } from "../search/place-field";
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
  withKind,
  type Leg,
  type Spot,
  type Trip,
} from "./flights";

function focus(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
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
  value: Spot;
  problem?: string;
  change: (code: Spot) => void;
}) {
  return (
    <PlaceField
      id={id}
      label={label}
      items={airports}
      code={value}
      problem={problem}
      change={(code) => change(airport(code)?.code ?? "")}
    />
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
  const [review, setReview] = useState(false);
  const [ask, setAsk] = useState(false);
  const after = useRef<string | null>(null);
  const problems = checkedOn ? check(trip, checkedOn) : {};
  const shown = Object.entries(problems);
  const legs = legsFor(trip);
  const multi = trip.kind === "multi";
  const first = trip.legs[0]!;
  const last = legs[legs.length - 1]!;
  const place = airport(last.to)?.place ?? null;

  function leg(index: number, change: Partial<Leg>) {
    setTrip((current) => ({
      ...current,
      legs: current.legs.map((item, i) =>
        i === index ? { ...item, ...change } : item,
      ),
    }));
  }
  function submit() {
    const day = localToday();
    const found = Object.keys(check(trip, day));
    setCheckedOn(day);
    if (found[0]) focus(found[0]);
    else setReview(true);
  }
  function close() {
    setReview(false);
    setAsk(false);
  }
  function restore() {
    const target = after.current;
    after.current = null;
    if (target === "explore" && place) explore(place);
    else if (target === "edit") focus("leg-0-from");
    else focus("review-trip");
  }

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
              <ArrowLeftRight size={18} />
            </button>
            <Place
              id={`leg-${i}-to`}
              label={multi ? `Flight ${i + 1} to` : "To"}
              value={item.to}
              problem={problems[`leg-${i}-to`]}
              change={(to) => leg(i, { to })}
            />
          </div>
          <DateField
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
              <DateField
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
            <TravellerField
              party={trip.party}
              cabin={trip.cabin}
              cabins={cabins}
              problem={problems.party}
              change={(party, cabin) =>
                setTrip((current) => ({ ...current, party, cabin }))
              }
            />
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
                  <Trash2 size={18} />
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
          <Plus size={18} />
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

      {review && (
        <Dialog
          title={ask ? askTitle : "Review your trip"}
          description={
            ask
              ? askDescription
              : "This is a planning preview. Fares and seats aren’t shown, and nothing has been booked."
          }
          onDismiss={close}
          onRestore={restore}
        >
          {ask ? (
            <EnquiryForm
              trip={flightEnquiry(trip)}
              summary={[
                `${airport(first.from)?.city} to ${airport(last.to)?.city}${trip.kind === "round" ? " and back" : ""}`,
                describe(first.date).full,
                partyLabel(trip.party),
                trip.cabin,
              ].join(" · ")}
              onBack={() => {
                setAsk(false);
                focus("ask-expert");
              }}
              onClose={close}
            />
          ) : (
            <>
              <ol className="trip-summary">
                {legs.map((item, i) => (
                  <li key={i}>
                    <b>
                      {airport(item.from)?.city}
                      <RouteLine />
                      <span className="sr-only"> to </span>
                      {airport(item.to)?.city}
                    </b>
                    <span>
                      {item.from} to {item.to} · {describe(item.date).full}
                    </span>
                  </li>
                ))}
                {trip.kind === "round" && (
                  <li>
                    <b>
                      {airport(first.to)?.city}
                      <RouteLine />
                      <span className="sr-only"> to </span>
                      {airport(first.from)?.city}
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
                    setReview(false);
                  }}
                >
                  See sample holidays in {place}
                </button>
              )}
              <AskExpert onAsk={() => setAsk(true)} />
              <div className="dialog-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    after.current = "edit";
                    setReview(false);
                  }}
                >
                  Edit trip
                </Button>
                <Button type="button" onClick={() => setReview(false)}>
                  Done
                </Button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </form>
  );
}
