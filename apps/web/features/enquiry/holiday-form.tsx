"use client";
import { useKeyboardSpace } from "@/features/form/keyboard";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  MapPin,
  PlaneTakeoff,
  UsersRound,
  Check,
  ChevronDown,
  FastForward,
  Compass,
  Wallet,
  Coins,
  Banknote,
  Gem,
  Phone,
  Mail,
  TreePalm,
  Landmark,
  Mountain,
  Building2,
  LayoutGrid,
  CircleCheck,
} from "lucide-react";
import {
  CheckField,
  ChoiceCards,
  ComboboxField,
  composePhone,
  LoadingButton,
  PhoneField,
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

import { TripSummary } from "./trip-summary";
import { Photo, type Photograph } from "../home/photography";
import { airports } from "../home/flights";
import "./holiday-form.css";

const failures: Partial<Record<Outcome, string>> = {
  invalid: "We couldn’t accept these details. Check them and try again.",
  limited: "Too many enquiries right now. Try again in a few minutes.",
  unavailable: "Enquiries are unavailable right now. Try again later.",
};

const cities = Array.from(
  new Set(airports.map((airport) => airport.city)),
).sort();
const moods: [HolidayStyle, Photograph, typeof Mountain][] = [
  ["beach", "islands", TreePalm],
  ["culture", "jaipur", Landmark],
  ["mountains", "alpine", Mountain],
  ["city", "dubai", Building2],
];
export function HolidayEnquiryForm({
  kind,
  destination,
  packageSlug = "",
  packageTitle = "",
  packagePhoto,
  places = [],
  initialStyle = "",
}: {
  kind: HolidayEnquiry["kind"];
  destination: string;
  packageSlug?: string;
  packageTitle?: string;
  packagePhoto?: Photograph;
  places?: { value: string; label: string }[];
  initialStyle?: HolidayStyle | "";
}) {
  useKeyboardSpace();
  const form = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const [more, showMore] = useState(!!initialStyle);
  const [notes, showNotes] = useState(false);
  const [styles, showStyles] = useState(initialStyle === "city");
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
    if (first === "enquiry-message") showNotes(true);
    if (first === "enquiry-hotel" || first === "enquiry-transfer")
      showMore(true);
    requestAnimationFrame(() =>
      form.current?.querySelector<HTMLElement>("#" + first)?.focus(),
    );
  }

  function nextStep() {
    setChecked(true);
    const found = checkHoliday(trip);
    const messageProblem = checkContact(filled)["enquiry-message"];
    if (messageProblem) found["enquiry-message"] = messageProblem;
    if (Object.keys(found).length) {
      focusFirst(found);
      return;
    }
    setChecked(false);
    setStep(1);
    requestAnimationFrame(() =>
      form.current?.querySelector<HTMLElement>(".quote-heading")?.focus(),
    );
  }

  async function send() {
    setChecked(true);
    const found = { ...checkHoliday(trip), ...checkContact(filled) };
    if (Object.keys(found)[0]) {
      if (Object.keys(checkHoliday(trip)).length) setStep(0);
      focusFirst(found);
      return;
    }
    if (sending.current) return;
    sending.current = true;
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
    sending.current = false;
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
      ref={form}
      className="ah-form holiday-enquiry quote-journey"
      aria-label="Holiday enquiry"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (step === 0) nextStep();
        else void send();
      }}
    >
      <div className="quote-layout">
        <StepIndicator
          step={step}
          labels={["Trip preferences", "Contact details"]}
        />
        <TripSummary
          photo={packagePhoto}
          trip={trip}
          label={
            packageTitle ||
            options.find((o) => o.value === place)?.label ||
            place
          }
        />
        <div className="quote-main">
          <p className="quote-preview">Preview only. Use test details.</p>
          <h2 tabIndex={-1} className="quote-heading">
            {step ? "Contact details" : "Plan your holiday"}
          </h2>
          {step === 0 ? (
            <div key="trip" className="ah-step-panel">
              <div className="quote-pair">
                <div className="quote-icon">
                  <MapPin />
                  {kind === "package" && packageSlug ? (
                    <div className="ah-field">
                      <span id="package-label">Package</span>
                      <div
                        id="enquiry-package"
                        role="textbox"
                        aria-readonly="true"
                        aria-labelledby="package-label"
                      >
                        {packageTitle || packageSlug}
                      </div>
                    </div>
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
                </div>
                <div className="quote-icon">
                  <PlaneTakeoff />
                  <TextField
                    list="quote-cities"
                    placeholder="Enter your city"
                    id="enquiry-city"
                    label="Departure city"
                    maxLength={40}
                    value={city}
                    error={problems["enquiry-city"]}
                    onChange={(event) => setCity(event.target.value)}
                  />
                  <datalist id="quote-cities">
                    {cities.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                </div>
              </div>{" "}
              {!flexible && (
                <div className="ah-dates">
                  <div className="quote-icon">
                    <CalendarDays />
                    <TextField
                      id="enquiry-start"
                      label="Departure date"
                      type="date"
                      value={start}
                      error={problems["enquiry-start"]}
                      onChange={(event) => setStart(event.target.value)}
                    />
                  </div>
                  <div className="quote-icon">
                    <CalendarDays />
                    <TextField
                      id="enquiry-end"
                      label="Return date"
                      min={start || undefined}
                      type="date"
                      value={end}
                      error={problems["enquiry-end"]}
                      onChange={(event) => setEnd(event.target.value)}
                    />
                  </div>
                </div>
              )}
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
              <h3 className="quote-travellers">
                <UsersRound />
                Travellers
              </h3>
              <div className="quote-counts">
                {" "}
                <TravellerCounter
                  id="enquiry-adults"
                  label="Adults"
                  value={adults}
                  min={Math.max(1, infants)}
                  max={9 - children - infants}
                  onChange={setAdults}
                />
                <TravellerCounter
                  id="enquiry-children"
                  label="Children"
                  value={children}
                  min={0}
                  max={9 - adults - infants}
                  onChange={setChildren}
                />
                <TravellerCounter
                  id="enquiry-infants"
                  label="Infants"
                  value={infants}
                  min={0}
                  max={Math.min(4, adults, 9 - adults - children)}
                  onChange={setInfants}
                />
                {problems["enquiry-adults"] && (
                  <p className="ah-error">{problems["enquiry-adults"]}</p>
                )}
              </div>
              <button
                className="quote-toggle"
                type="button"
                aria-expanded={more}
                onClick={() => showMore(!more)}
              >
                More preferences
                <ChevronDown />
              </button>
              <div className="quote-fold" inert={!more}>
                <div>
                  <h3>Holiday type</h3>
                  <p>Choose a style or select it again to clear.</p>
                  <div className="quote-moods">
                    {moods
                      .slice(0, styles ? 4 : 3)
                      .map(([key, image, Icon]) => (
                        <button
                          type="button"
                          key={key}
                          aria-pressed={key === style}
                          onClick={() => setStyle(key === style ? "" : key)}
                        >
                          <Photo name={image} decorative sizes="180px" />
                          <span>
                            <Icon size={18} />
                            {holidayStyles[key]}
                          </span>
                          {key === style && (
                            <Check className="choice-check" size={18} />
                          )}
                        </button>
                      ))}
                    {!styles && (
                      <button type="button" onClick={() => showStyles(true)}>
                        <Photo name="dubai" decorative sizes="180px" />
                        <span>
                          <LayoutGrid size={18} />
                          More
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="quote-pair">
                    <TextField
                      id="enquiry-hotel"
                      label="Hotel preference (optional)"
                      placeholder="Hotel, villa or area"
                      maxLength={80}
                      value={hotel}
                      error={problems["enquiry-hotel"]}
                      onChange={(event) => setHotel(event.target.value)}
                    />
                    <TextField
                      id="enquiry-transfer"
                      label="Transfer preference (optional)"
                      placeholder="Airport transfer or private car"
                      maxLength={80}
                      value={transfer}
                      error={problems["enquiry-transfer"]}
                      onChange={(event) => setTransfer(event.target.value)}
                    />
                  </div>
                  <p className="ah-hint">Subject to availability.</p>
                </div>
              </div>
              <button
                className="quote-toggle"
                type="button"
                aria-expanded={notes}
                onClick={() => showNotes(!notes)}
              >
                Budget &amp; notes
                <ChevronDown />
              </button>
              <div className="quote-fold quote-budget" inert={!notes}>
                <div>
                  <ChoiceCards
                    icons={[
                      <FastForward key="skip" />,
                      <Compass key="open" />,
                      <Wallet key="wallet" />,
                      <Coins key="coins" />,
                      <Banknote key="cash" />,
                      <Gem key="gem" />,
                    ]}
                    legend="Preferred budget (optional)"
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
                    placeholder="Tell us about must-see places, dietary needs or a special occasion."
                    error={problems["enquiry-message"]}
                    label="Additional requirements (optional)"
                    rows={3}
                    maxLength={messageLimit}
                    value={contact.message}
                    onChange={(event) =>
                      update({ message: event.target.value })
                    }
                  />
                  <small className="quote-limit">
                    {contact.message.length} / {messageLimit}
                  </small>
                </div>
              </div>
              <LoadingButton busy={false}>
                Continue to contact details <ArrowRight size={19} />
              </LoadingButton>
            </div>
          ) : (
            <div className="ah-step-panel" key="contact">
              <TextField
                id="enquiry-name"
                placeholder="Enter your full name"
                label="Full name"
                autoComplete="name"
                maxLength={80}
                value={contact.name}
                error={problems["enquiry-name"]}
                onChange={(event) => update({ name: event.target.value })}
              />
              <TextField
                id="enquiry-email"
                placeholder="Enter your email address"
                label="Email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={contact.email}
                error={problems["enquiry-email"]}
                onChange={(event) => update({ email: event.target.value })}
              />
              <PhoneField
                searchable
                code={code}
                number={national}
                error={problems["enquiry-phone"]}
                onCode={setCode}
                onNumber={setNational}
              />
              <ChoiceCards
                icons={[<Mail key="email" />, <Phone key="phone" />]}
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
                Americco Holidays may use these details to reply to this
                enquiry. They’re deleted after {retentionDays} days.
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
                  disabled={state === "sending"}
                  aria-label="Back to trip preferences"
                  onClick={() => {
                    setChecked(false);
                    setStep(0);
                    requestAnimationFrame(() =>
                      form.current
                        ?.querySelector<HTMLElement>(".quote-heading")
                        ?.focus(),
                    );
                  }}
                >
                  <ArrowLeft size={18} />
                  Back
                </button>
                <LoadingButton busy={state === "sending"}>
                  {state === "sending"
                    ? "Sending…"
                    : "Request personalized quote"}
                </LoadingButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
