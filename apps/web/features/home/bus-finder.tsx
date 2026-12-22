"use client";

import { useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AskExpert, askDescription, askTitle } from "../enquiry/ask-expert";
import { EnquiryForm } from "../enquiry/enquiry-form";
import { busEnquiry } from "../enquiry/model";
import { DateField } from "../flights/fields";
import { RouteLine } from "../flights/route-line";
import { CountField } from "../search/count-field";
import { PlaceField } from "../search/place-field";
import { describe, localToday } from "./flights";
import { busCities, city } from "./places";
import {
  busLimits,
  checkRide,
  plannedRide,
  seatLabel,
  type Ride,
} from "./planners";

function focus(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

export function BusFinder({ today }: { today: string }) {
  const [ride, setRide] = useState<Ride>(() => plannedRide(today));
  const [checkedOn, setCheckedOn] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [ask, setAsk] = useState(false);
  const edit = useRef(false);
  const problems = checkedOn ? checkRide(ride, checkedOn) : {};
  const shown = Object.entries(problems);
  const from = city(ride.from);
  const to = city(ride.to);
  const update = (change: Partial<Ride>) =>
    setRide((current) => ({ ...current, ...change }));

  function close() {
    setReview(false);
    setAsk(false);
  }
  function submit() {
    const day = localToday();
    const found = Object.keys(checkRide(ride, day));
    setCheckedOn(day);
    if (found[0]) focus(found[0]);
    else setReview(true);
  }

  return (
    <form
      id="bus-search"
      aria-label="Plan a bus journey"
      className="flight-search planner-search"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="trip-row bus-row">
        <div className="trip-route">
          <PlaceField
            id="bus-from"
            label="From"
            kind="city"
            items={busCities}
            code={ride.from}
            problem={problems["bus-from"]}
            change={(code) => update({ from: code })}
          />
          <button
            type="button"
            className="swap"
            aria-label="Swap departure and destination cities"
            onClick={() => update({ from: ride.to, to: ride.from })}
          >
            <ArrowLeftRight size={18} />
          </button>
          <PlaceField
            id="bus-to"
            label="To"
            kind="city"
            items={busCities}
            code={ride.to}
            problem={problems["bus-to"]}
            change={(code) => update({ to: code })}
          />
        </div>
        <DateField
          id="bus-date"
          label="Travel date"
          value={ride.date}
          min={today}
          problem={problems["bus-date"]}
          change={(date) => update({ date })}
        />
        <CountField
          id="bus-seats"
          label="Passengers"
          value={ride.seats}
          unit={ride.seats === 1 ? "Seat" : "Seats"}
          detail="Any bus type"
          title="Passengers"
          description={`Up to ${busLimits.seats} passengers.`}
          problem={problems["bus-seats"]}
          counters={[
            {
              key: "seats",
              name: "Passengers",
              hint: "Each passenger needs a seat",
              value: ride.seats,
              min: 1,
              max: busLimits.seats,
            },
          ]}
          change={(_, seats) => update({ seats })}
        />
      </div>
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
      <Button id="review-bus" type="submit" className="panel-action">
        Review journey
      </Button>

      {review && from && to && (
        <Dialog
          title={ask ? askTitle : "Review your bus journey"}
          description={
            ask
              ? askDescription
              : "This is a planning preview. Fares and seats aren’t shown, and nothing has been booked."
          }
          onDismiss={close}
          onRestore={() => {
            focus(edit.current ? "bus-from" : "review-bus");
            edit.current = false;
          }}
        >
          {ask ? (
            <EnquiryForm
              trip={busEnquiry(ride)}
              summary={[
                `${from.city} to ${to.city}`,
                describe(ride.date).full,
                seatLabel(ride.seats),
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
                <li>
                  <b>
                    {from.city}
                    <RouteLine />
                    <span className="sr-only"> to </span>
                    {to.city}
                  </b>
                  <span>{describe(ride.date).full}</span>
                </li>
              </ol>
              <p className="trip-who">{seatLabel(ride.seats)}</p>
              <AskExpert onAsk={() => setAsk(true)} />
              <div className="dialog-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    edit.current = true;
                    setReview(false);
                  }}
                >
                  Edit journey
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
