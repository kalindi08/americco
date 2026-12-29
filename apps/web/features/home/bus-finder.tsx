"use client";

import { useRef, useState } from "react";
import { Preference, TicketField, RouteBridge, Segments } from "./ticket";
import { CalendarDays, UsersRound, Bus, BedDouble } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AskExpert, askDescription, askTitle } from "../enquiry/ask-expert";
import { EnquiryForm } from "../enquiry/enquiry-form";
import { busEnquiry } from "../enquiry/model";
import { DateField } from "../flights/fields";
import { RouteLine } from "../flights/route-line";
import { CountField } from "../search/count-field";
import { PlaceField } from "../search/place-field";
import { describe, localToday, shift } from "./flights";
import { busCities, city } from "./places";
import {
  busLimits,
  busTypes,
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
  const [reverse, setReverse] = useState(false);
  const [review, setReview] = useState(false);
  const [ask, setAsk] = useState(false);
  const edit = useRef(false);
  const problems = checkedOn ? checkRide(ride, checkedOn) : {};
  const shown = Object.entries(problems);
  const from = city(ride.from);
  const to = city(ride.to);
  const update = (change: Partial<Ride>) =>
    setRide((current) => ({ ...current, ...change }));

  const round = ride.back !== undefined;
  const preferences = [
    ride.busType,
    ride.back && "Return " + describe(ride.back).full,
  ]
    .filter(Boolean)
    .join(" · ");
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
      <div className="ticket-options">
        <Segments
          options={["One way", "Round trip"] as const}
          label="Bus journey"
          name="bus-kind"
          selected={round ? "Round trip" : "One way"}
          change={(kind) =>
            update({
              back:
                kind === "Round trip"
                  ? shift(ride.date || today, 1)
                  : undefined,
            })
          }
        />
      </div>
      <div className="trip-row bus-row">
        <div className="trip-route">
          <PlaceField
            id="bus-from"
            scene="india-mumbai"
            label="From"
            kind="city"
            items={busCities}
            code={ride.from}
            problem={problems["bus-from"]}
            change={(code) => update({ from: code })}
          />
          <RouteBridge
            bus
            reverse={reverse}
            label="Swap departure and destination cities"
            onSwap={() => {
              setReverse((v) => !v);
              update({ from: ride.to, to: ride.from });
            }}
          />
          <PlaceField
            id="bus-to"
            scene="india-udaipur"
            label="To"
            kind="city"
            items={busCities}
            code={ride.to}
            problem={problems["bus-to"]}
            change={(code) => update({ to: code })}
          />
        </div>
        <div className={round ? "ticket-fields return-bus" : "ticket-fields"}>
          <TicketField icon={CalendarDays}>
            <DateField
              id="bus-date"
              label="Departure"
              value={ride.date}
              min={today}
              problem={problems["bus-date"]}
              change={(date) =>
                update(
                  ride.back && ride.back < date
                    ? { date, back: date }
                    : { date },
                )
              }
            />
          </TicketField>
          {round && (
            <TicketField icon={CalendarDays}>
              <DateField
                id="bus-back"
                label="Return"
                value={ride.back ?? ""}
                min={ride.date || today}
                problem={problems["bus-back"]}
                change={(back) => update({ back })}
              />
            </TicketField>
          )}
          <TicketField icon={UsersRound}>
            <CountField
              id="bus-seats"
              label="Passengers"
              value={ride.seats}
              unit={ride.seats === 1 ? "Seat" : "Seats"}
              detail={seatLabel(ride.seats)}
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
          </TicketField>
          <Preference
            label="Bus type"
            icon={BedDouble}
            choices={busTypes}
            value={ride.busType ?? ""}
            placeholder="Any bus type"
            change={(busType) => update({ busType })}
          />
          <Button id="review-bus" type="submit" className="panel-action">
            <Bus size={22} />
            Review trip
          </Button>
        </div>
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
              preference={preferences}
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
              <p className="trip-who">
                {seatLabel(ride.seats)} · {round ? "Round trip" : "One way"}{" "}
                {preferences && " · " + preferences}
              </p>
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
