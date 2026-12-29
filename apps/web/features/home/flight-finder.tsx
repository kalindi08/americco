"use client";

import { useRef, useState } from "react";
import {
  Plane,
  ArrowRight,
  CalendarDays,
  UsersRound,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { transferPlan } from "../flights/planner-transfer";
import { TicketField, Nights, RouteBridge } from "./ticket";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AskExpert, askDescription, askTitle } from "../enquiry/ask-expert";
import { EnquiryForm } from "../enquiry/enquiry-form";
import { flightEnquiry } from "../enquiry/model";
import { DateField, TravellerField } from "../flights/fields";
import { FlightArc, airportPhoto } from "../flights/flight-art";
import { RouteCredit } from "../catalog/route-credit";
import { Photo } from "./photography";
import { PlaneTakeoff, PlaneLanding, CheckCircle, Pencil } from "lucide-react";
import "./air-review.css";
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
      scene={id.endsWith("-from") ? "mountains" : "islands"}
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

  const panorama = airportPhoto(airport(last.to));
  const swipeStart = useRef<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  function dismiss() {
    if (ask || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close();
      return;
    }
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      close();
    }, 240);
  }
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
      <div className="ticket-options">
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
        <label className="direct-check">
          <input
            type="checkbox"
            checked={!!trip.directOnly}
            onChange={(e) => setTrip({ ...trip, directOnly: e.target.checked })}
          />
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7" pathLength="1" />
          </svg>
          Non-stop only
        </label>
        {!multi && (
          <Link
            href="/flights"
            prefetch={false}
            onNavigate={() => transferPlan(trip)}
            className="planner-link"
          >
            Try flight search <ArrowRight size={15} />
          </Link>
        )}
      </div>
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
            <RouteBridge
              label={
                multi
                  ? `Swap cities for flight ${i + 1}`
                  : "Swap departure and arrival cities"
              }
              onSwap={() => leg(i, { from: item.to, to: item.from })}
            />
            <Place
              id={`leg-${i}-to`}
              label={multi ? `Flight ${i + 1} to` : "To"}
              value={item.to}
              problem={problems[`leg-${i}-to`]}
              change={(to) => leg(i, { to })}
            />
          </div>
          <div className="ticket-fields">
            <TicketField icon={CalendarDays}>
              <DateField
                id={`leg-${i}-date`}
                label={multi ? "Date" : "Departure"}
                value={item.date}
                min={i > 0 ? (trip.legs[i - 1]?.date ?? today) : today}
                problem={problems[`leg-${i}-date`]}
                change={(date) => leg(i, { date })}
              />
            </TicketField>
            {!multi && (
              <Nights
                start={first.date}
                end={trip.kind === "round" ? trip.back : ""}
              />
            )}
            {!multi && (
              <TicketField icon={CalendarDays}>
                {trip.kind === "round" ? (
                  <DateField
                    id="back"
                    label="Return"
                    value={trip.back}
                    min={first.date || today}
                    problem={problems.back}
                    change={(back) =>
                      setTrip((current) => ({ ...current, back }))
                    }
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
                )}
              </TicketField>
            )}
            {i === 0 ? (
              <TicketField icon={UsersRound}>
                <TravellerField
                  party={trip.party}
                  cabin={trip.cabin}
                  cabins={cabins}
                  problem={problems.party}
                  change={(party, cabin) =>
                    setTrip((current) => ({ ...current, party, cabin }))
                  }
                />
              </TicketField>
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
            {i === legs.length - 1 && (
              <Button id="review-trip" type="submit" className="panel-action">
                <Plane size={22} />
                Review trip
              </Button>
            )}
          </div>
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

      {review && (
        <Dialog
          flightReview={!ask}
          title={ask ? askTitle : "Review your trip"}
          description={
            ask
              ? askDescription
              : "This is a planning preview. Fares and seats aren’t shown, and nothing has been booked."
          }
          onDismiss={dismiss}
          onRestore={restore}
        >
          {ask ? (
            <EnquiryForm
              trip={flightEnquiry(trip)}
              preference={trip.directOnly ? "Non-stop flights only." : ""}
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
              <div
                className="sheet-handle"
                aria-hidden="true"
                data-leaving={leaving}
                onPointerDown={(e) => {
                  swipeStart.current = e.clientY;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerUp={(e) => {
                  if (
                    swipeStart.current !== null &&
                    e.clientY - swipeStart.current > 60
                  )
                    dismiss();
                  swipeStart.current = null;
                }}
              />
              {panorama && (
                <div className="review-view">
                  <Photo
                    name={panorama}
                    decorative
                    priority
                    sizes="(max-width:760px) 100vw, 760px"
                  />
                </div>
              )}
              {panorama && <RouteCredit name={panorama} />}
              <ol className="review-legs">
                {[
                  ...legs,
                  ...(trip.kind === "round"
                    ? [{ from: first.to, to: first.from, date: trip.back }]
                    : []),
                ].map(({ from, to, date }, i) => (
                  <li key={i}>
                    <div>
                      {i && !multi ? <PlaneLanding /> : <PlaneTakeoff />}
                      <strong>
                        {multi
                          ? "Flight " + (i + 1)
                          : i
                            ? "Return"
                            : "Outbound"}
                      </strong>
                      <span>
                        <span className="sr-only">
                          {from} to {to} ·{" "}
                        </span>
                        {describe(date).full}
                      </span>
                    </div>
                    <p>
                      <b>{airport(from)?.city}</b>
                      {from}
                    </p>
                    <FlightArc />
                    <p>
                      <b>{airport(to)?.city}</b>
                      {to}
                    </p>
                  </li>
                ))}
              </ol>
              <p className="trip-who">
                <UsersRound size={18} />
                {partyLabel(trip.party)} · {trip.cabin} ·{" "}
                {trip.directOnly ? "Non-stop only" : "Connections allowed"}
              </p>
              {!multi && (
                <Link
                  href="/flights"
                  prefetch={false}
                  onNavigate={() => transferPlan(trip)}
                  className="review-search"
                >
                  Search sample flights <ArrowRight size={16} />
                </Link>
              )}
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

              <div className="dialog-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    after.current = "edit";
                    dismiss();
                  }}
                >
                  <Pencil size={17} /> Edit trip
                </Button>
                <AskExpert onAsk={() => setAsk(true)} />
                <Button type="button" onClick={dismiss}>
                  <CheckCircle size={17} />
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
