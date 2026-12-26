"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import {
  CheckField,
  ChoiceCards,
  ComboboxField,
  composePhone,
  LoadingButton,
  PhoneField,
  SelectField,
  StepIndicator,
  TextAreaField,
  TextField,
  TravellerCounter,
} from "@/features/form/fields";
import { submitHolidayEnquiry } from "./actions";
import {
  budgetBands,
  checkContact,
  checkHoliday,
  emptyContact,
  holidayEnquiry,
  holidayStyles,
  messageLimit,
  retentionDays,
  type BudgetBand,
  type Contact,
  type HolidayEnquiry,
  type HolidayStyle,
  type Outcome,
} from "./model";

const failures: Partial<Record<Outcome, string>> = {
  invalid: "We couldn’t accept these details. Check them and try again.",
  limited: "Too many enquiries right now. Try again in a few minutes.",
  unavailable: "Enquiries are unavailable right now. Try again later.",
};

const styleOptions = [
  { value: "", label: "No preference yet" },
  ...Object.entries(holidayStyles).map(([value, label]) => ({ value, label })),
];

export function HolidayEnquiryForm({
  kind,
  destination,
  packageSlug = "",
  packageTitle = "",
  places = [],
  initialStyle = "",
}: {
  kind: HolidayEnquiry["kind"];
  destination: string;
  packageSlug?: string;
  packageTitle?: string;
  places?: { value: string; label: string }[];
  initialStyle?: HolidayStyle | "";
}) {
  const [step, setStep] = useState(0);
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [place, setPlace] = useState(destination);
  const [city, setCity] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [flexible, setFlexible] = useState(false);
  const [style, setStyle] = useState<HolidayStyle | "">(initialStyle);
  const [hotel, setHotel] = useState("");
  const [transfer, setTransfer] = useState("");
  const [budget, setBudget] = useState<BudgetBand | "">("");
  const [code, setCode] = useState("+91");
  const [national, setNational] = useState("");
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<Outcome | "idle" | "sending">("idle");
  const [reference, setReference] = useState("");
  const started = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const key = useRef("");
  const phone = composePhone(code, national);
  const trip = holidayEnquiry(
    kind,
    place,
    packageSlug,
    { adults, children, infants },
    {
      departure_city: city,
      travel_start: start,
      travel_end: end,
      flexible_dates: flexible,
      holiday_type: (style || null) as HolidayStyle | null,
      hotel_preference: hotel,
      transfer_preference: transfer,
      budget: budget || null,
    },
  );
  const filled = { ...contact, phone };
  const tripProblems = checked || step === 1 ? checkHoliday(trip) : {};
  const contactProblems = checked ? checkContact(filled) : {};
  const problems = { ...tripProblems, ...contactProblems };
  const update = (change: Partial<Contact>) =>
    setContact((current) => ({ ...current, ...change }));
  const options =
    places.length > 0
      ? places
      : place
        ? [{ value: place, label: place.replaceAll("-", " ") }]
        : [];

  useEffect(() => {
    started.current = Date.now();
    key.current = crypto.randomUUID();
  }, []);

  function focusFirst(found: Record<string, string | undefined>) {
    const first = Object.keys(found)[0];
    if (first) document.getElementById(first)?.focus();
  }

  function nextStep() {
    setChecked(true);
    const found = checkHoliday(trip);
    if (Object.keys(found).length) {
      focusFirst(found);
      return;
    }
    setChecked(false);
    setStep(1);
  }

  async function send() {
    setChecked(true);
    const found = { ...checkHoliday(trip), ...checkContact(filled) };
    if (Object.keys(found)[0]) {
      if (Object.keys(checkHoliday(trip)).length) setStep(0);
      focusFirst(found);
      return;
    }
    setState("sending");
    const receipt = await submitHolidayEnquiry(
      trip,
      filled,
      Date.now() - started.current,
      trap.current?.value ?? "",
      key.current,
    ).catch(() => ({ outcome: "unavailable" as const }));
    if (receipt.outcome === "received" && receipt.reference) {
      setReference(receipt.reference);
      setState("received");
      return;
    }
    setState(receipt.outcome === "received" ? "unavailable" : receipt.outcome);
  }

  if (state === "received")
    return (
      <div id="enquiry-done" className="enquiry-done" tabIndex={-1}>
        <CircleCheck size={18} />
        <p>
          <b>Enquiry received</b>
          <span>
            Reference {reference}. In this preview nobody will contact you. Test
            details are deleted after {retentionDays} days.
          </span>
        </p>
      </div>
    );

  return (
    <form
      id="enquiry-form"
      className="ah-form holiday-enquiry"
      aria-label="Holiday enquiry"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (step === 0) nextStep();
        else void send();
      }}
    >
      <p className="enquiry-note">
        Preview only: use test details. Nothing is booked from this form.
      </p>
      <StepIndicator
        step={step}
        labels={["Trip preferences", "Contact details"]}
      />
      {packageTitle ? (
        <p className="ah-summary">
          <b>{packageTitle}</b>
          Selected package for this quote request
        </p>
      ) : null}
      {step === 0 ? (
        <div className="ah-step-panel">
          {kind === "package" && packageSlug ? (
            <TextField
              id="enquiry-package"
              label="Package"
              value={packageTitle || packageSlug}
              readOnly
            />
          ) : options.length > 0 ? (
            <ComboboxField
              id="enquiry-destination"
              label="Destination"
              value={place}
              options={options}
              error={problems["enquiry-destination"]}
              placeholder="Search destinations"
              onChange={setPlace}
            />
          ) : (
            <TextField
              id="enquiry-destination"
              label="Destination"
              value={place}
              error={problems["enquiry-destination"]}
              onChange={(event) =>
                setPlace(event.target.value.trim().toLowerCase())
              }
            />
          )}
          <TextField
            id="enquiry-city"
            label="Departure city"
            maxLength={40}
            value={city}
            error={problems["enquiry-city"]}
            onChange={(event) => setCity(event.target.value)}
          />
          <CheckField
            id="enquiry-flexible"
            checked={flexible}
            onChange={(value) => {
              setFlexible(value);
              if (value) {
                setStart("");
                setEnd("");
              }
            }}
          >
            Dates are flexible
          </CheckField>
          {!flexible && (
            <div className="ah-dates">
              <TextField
                id="enquiry-start"
                label="Preferred departure"
                type="date"
                value={start}
                error={problems["enquiry-start"]}
                onChange={(event) => setStart(event.target.value)}
              />
              <TextField
                id="enquiry-end"
                label="Preferred return"
                type="date"
                value={end}
                error={problems["enquiry-end"]}
                onChange={(event) => setEnd(event.target.value)}
              />
            </div>
          )}
          <TravellerCounter
            id="enquiry-adults"
            label="Adults"
            value={adults}
            min={1}
            max={9}
            onChange={setAdults}
          />
          <TravellerCounter
            id="enquiry-children"
            label="Children"
            value={children}
            min={0}
            max={8}
            onChange={setChildren}
          />
          <TravellerCounter
            id="enquiry-infants"
            label="Infants"
            value={infants}
            min={0}
            max={4}
            onChange={setInfants}
          />
          {problems["enquiry-adults"] && (
            <p className="ah-error">{problems["enquiry-adults"]}</p>
          )}
          <SelectField
            id="enquiry-style"
            label="Holiday type"
            value={style}
            onChange={(event) =>
              setStyle(event.target.value as HolidayStyle | "")
            }
          >
            {styleOptions.map((item) => (
              <option key={item.value || "none"} value={item.value}>
                {item.label}
              </option>
            ))}
          </SelectField>
          <TextField
            id="enquiry-hotel"
            label="Hotel preference (optional)"
            hint="A request only. This preview does not list hotel inventory."
            maxLength={80}
            value={hotel}
            error={problems["enquiry-hotel"]}
            onChange={(event) => setHotel(event.target.value)}
          />
          <TextField
            id="enquiry-transfer"
            label="Transfer preference (optional)"
            hint="A request only. Vehicle availability is not shown."
            maxLength={80}
            value={transfer}
            error={problems["enquiry-transfer"]}
            onChange={(event) => setTransfer(event.target.value)}
          />
          <ChoiceCards
            legend="Preferred budget (optional, not a package price)"
            name="enquiry-budget"
            value={budget}
            options={[
              { value: "", label: "Skip for now" },
              ...Object.entries(budgetBands).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
            onChange={(value) => setBudget(value as BudgetBand | "")}
          />
          <TextAreaField
            id="enquiry-message"
            label="Additional requirements (optional)"
            rows={3}
            maxLength={messageLimit}
            value={contact.message}
            onChange={(event) => update({ message: event.target.value })}
          />
          <div className="ah-summary" aria-live="polite">
            <b>Quote summary</b>
            <span>
              {adults} {adults === 1 ? "adult" : "adults"}
              {children ? `, ${children} children` : ""}
              {infants ? `, ${infants} infants` : ""}
              {flexible
                ? " · flexible dates"
                : start && end
                  ? ` · ${start} to ${end}`
                  : ""}
            </span>
            <span>
              A personalized quote is not a confirmed price or booking.
            </span>
          </div>
          <LoadingButton busy={false}>
            Continue to contact details
          </LoadingButton>
        </div>
      ) : (
        <div className="ah-step-panel">
          <TextField
            id="enquiry-name"
            label="Full name"
            autoComplete="name"
            maxLength={80}
            value={contact.name}
            error={problems["enquiry-name"]}
            onChange={(event) => update({ name: event.target.value })}
          />
          <TextField
            id="enquiry-email"
            label="Email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={contact.email}
            error={problems["enquiry-email"]}
            onChange={(event) => update({ email: event.target.value })}
          />
          <PhoneField
            code={code}
            number={national}
            error={problems["enquiry-phone"]}
            onCode={setCode}
            onNumber={setNational}
          />
          <ChoiceCards
            legend="Best way to reach you"
            name="holiday-contact-by"
            value={contact.contactBy}
            options={[
              { value: "email", label: "Email" },
              { value: "phone", label: "Phone" },
            ]}
            onChange={(value) =>
              update({ contactBy: value as Contact["contactBy"] })
            }
          />
          <CheckField
            id="enquiry-consent"
            checked={contact.consent}
            error={problems["enquiry-consent"]}
            onChange={(value) => update({ consent: value })}
          >
            Americco Holidays may use these details to reply to this enquiry.
            They’re deleted after {retentionDays} days.
          </CheckField>
          <div className="enquiry-trap" aria-hidden="true">
            <label>
              Website
              <input
                ref={trap}
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </label>
          </div>
          <p className="enquiry-failure" role="alert">
            {failures[state as Outcome]}
          </p>
          <div className="ah-actions">
            <button
              type="button"
              className="ah-quiet"
              onClick={() => {
                setChecked(false);
                setStep(0);
              }}
            >
              Back to trip preferences
            </button>
            <LoadingButton busy={state === "sending"}>
              {state === "sending" ? "Sending…" : "Request personalized quote"}
            </LoadingButton>
          </div>
        </div>
      )}
    </form>
  );
}
