"use client";

import { useRef, useState } from "react";
import { BedDouble, CalendarDays, UsersRound } from "lucide-react";
import { TicketField, Nights, Segments } from "./ticket";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { AskExpert, askDescription, askTitle } from "../enquiry/ask-expert";
import { EnquiryForm } from "../enquiry/enquiry-form";
import { stayEnquiry } from "../enquiry/model";
import { DateField } from "../flights/fields";
import { CountField } from "../search/count-field";
import { PlaceField } from "../search/place-field";
import { region } from "../search/suggest";
import { describe, localToday, shift } from "./flights";
import { city, stayCities } from "./places";
import {
  checkStay,
  guestLabel,
  nights,
  plannedStay,
  stayLimits,
  stayTypes,
  type Stay,
} from "./planners";

function focus(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

export function StayFinder({ today }: { today: string }) {
  const [stay, setStay] = useState<Stay>(() => plannedStay(today));
  const [checkedOn, setCheckedOn] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [ask, setAsk] = useState(false);
  const edit = useRef(false);
  const problems = checkedOn ? checkStay(stay, checkedOn) : {};
  const shown = Object.entries(problems);
  const place = city(stay.city);
  const length = stay.checkIn && stay.checkOut ? nights(stay) : 0;
  const update = (change: Partial<Stay>) =>
    setStay((current) => ({ ...current, ...change }));

  function close() {
    setReview(false);
    setAsk(false);
  }
  function submit() {
    const day = localToday();
    const found = Object.keys(checkStay(stay, day));
    setCheckedOn(day);
    if (found[0]) focus(found[0]);
    else setReview(true);
  }

  return (
    <form
      id="stay-search"
      aria-label="Plan a stay"
      className="flight-search planner-search"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="ticket-options">
        <Segments
          name="stays"
          label="Stay type"
          options={stayTypes}
          selected={stay.stayType ?? "All stays"}
          change={(stayType) => update({ stayType })}
        />
      </div>
      <div className="trip-row stay-row">
        <PlaceField
          id="stay-city"
          scene={
            stay.stayType === "Resorts"
              ? "islands"
              : stay.stayType === "Villas"
                ? "alpine"
                : stay.stayType === "Hotels"
                  ? "dubai"
                  : "temple"
          }
          label="Where to"
          kind="city"
          items={stayCities}
          code={stay.city}
          problem={problems["stay-city"]}
          change={(code) => update({ city: code })}
        />
        <div className="ticket-fields">
          <TicketField icon={CalendarDays}>
            <DateField
              id="stay-in"
              label="Check-in"
              value={stay.checkIn}
              min={today}
              problem={problems["stay-in"]}
              change={(checkIn) =>
                update(
                  checkIn && stay.checkOut <= checkIn
                    ? { checkIn, checkOut: shift(checkIn, 1) }
                    : { checkIn },
                )
              }
            />
          </TicketField>
          <Nights start={stay.checkIn} end={stay.checkOut} />
          <TicketField icon={CalendarDays}>
            <DateField
              id="stay-out"
              label="Check-out"
              value={stay.checkOut}
              min={stay.checkIn ? shift(stay.checkIn, 1) : today}
              problem={problems["stay-out"]}
              change={(checkOut) => update({ checkOut })}
            />
          </TicketField>
          <TicketField icon={UsersRound}>
            <CountField
              id="stay-guests"
              label="Rooms & guests"
              value={stay.adults + stay.children}
              unit={stay.adults + stay.children === 1 ? "Guest" : "Guests"}
              detail={`${stay.rooms} ${stay.rooms === 1 ? "room" : "rooms"}${length > 0 ? ` · ${length} ${length === 1 ? "night" : "nights"}` : ""}`}
              title="Rooms and guests"
              description={`Up to ${stayLimits.rooms} rooms. Each room needs an adult.`}
              problem={problems["stay-guests"]}
              counters={[
                {
                  key: "rooms",
                  name: "Rooms",
                  hint: "One adult or more in each",
                  value: stay.rooms,
                  min: 1,
                  max: Math.min(stayLimits.rooms, stay.adults),
                },
                {
                  key: "adults",
                  name: "Adults",
                  hint: "12 years and over",
                  value: stay.adults,
                  min: Math.max(1, stay.rooms),
                  max: stayLimits.adults,
                },
                {
                  key: "children",
                  name: "Children",
                  hint: "Under 12",
                  value: stay.children,
                  min: 0,
                  max: stayLimits.children,
                },
              ]}
              change={(key, value) => update({ [key]: value } as Partial<Stay>)}
            />
          </TicketField>
          <Button id="review-stay" type="submit" className="panel-action">
            <BedDouble size={22} />
            Review stay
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

      {review && place && (
        <Dialog
          title={ask ? askTitle : "Review your stay"}
          description={
            ask
              ? askDescription
              : "This is a planning preview. Rates and rooms aren’t shown, and nothing has been booked."
          }
          onDismiss={close}
          onRestore={() => {
            focus(edit.current ? "stay-city" : "review-stay");
            edit.current = false;
          }}
        >
          {ask ? (
            <EnquiryForm
              trip={stayEnquiry(stay)}
              preference={
                stay.stayType && stay.stayType !== "All stays"
                  ? "Stay type: " + stay.stayType
                  : ""
              }
              summary={[
                place.city,
                `${length} ${length === 1 ? "night" : "nights"} from ${describe(stay.checkIn).full}`,
                guestLabel(stay),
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
                  <b>{place.city}</b>
                  <span>{region(place)}</span>
                </li>
                <li>
                  <b>
                    {length} {length === 1 ? "night" : "nights"}
                  </b>
                  <span>
                    {describe(stay.checkIn).full} to{" "}
                    {describe(stay.checkOut).full}
                  </span>
                </li>
              </ol>
              <p className="trip-who">
                {guestLabel(stay)} · {stay.stayType ?? "All stays"}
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
                  Edit stay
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
