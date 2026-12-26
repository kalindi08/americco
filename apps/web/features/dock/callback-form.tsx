"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import {
  CheckField,
  composePhone,
  LoadingButton,
  PhoneField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/features/form/fields";
import { submitHolidayEnquiry } from "@/features/enquiry/actions";
import {
  callbackWindows,
  checkCallback,
  emptyContact,
  messageLimit,
  retentionDays,
  type CallbackEnquiry,
  type CallbackWindow,
  type Contact,
  type Outcome,
} from "@/features/enquiry/model";

const failures: Partial<Record<Outcome, string>> = {
  invalid: "We couldn’t accept these details. Check them and try again.",
  limited: "Too many enquiries right now. Try again in a few minutes.",
  unavailable: "Callback requests are unavailable right now. Try again later.",
};

export function CallbackForm() {
  const [contact, setContact] = useState<Contact>({
    ...emptyContact,
    contactBy: "phone",
  });
  const [code, setCode] = useState("+91");
  const [national, setNational] = useState("");
  const [date, setDate] = useState("");
  const [window, setWindow] = useState<CallbackWindow | "">("");
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<Outcome | "idle" | "sending">("idle");
  const [reference, setReference] = useState("");
  const started = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const key = useRef("");
  const phone = composePhone(code, national);
  const filled = { ...contact, phone, contactBy: "phone" as const };
  const trip: CallbackEnquiry = {
    kind: "callback",
    preferred_date: date || null,
    preferred_window: window || null,
  };
  const problems = checked ? checkCallback(trip, filled) : {};

  useEffect(() => {
    started.current = Date.now();
    key.current = crypto.randomUUID();
  }, []);

  async function send() {
    setChecked(true);
    const found = checkCallback(trip, filled);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(first)?.focus();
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
      <div className="enquiry-done" tabIndex={-1}>
        <CircleCheck size={18} />
        <p>
          <b>Callback request received</b>
          <span>
            Reference {reference}. In this preview nobody will contact you. Test
            details are deleted after {retentionDays} days.
          </span>
        </p>
      </div>
    );

  return (
    <form
      className="ah-form holiday-enquiry"
      aria-label="Callback request"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <p className="enquiry-note">
        Preview only: use test details. A request does not confirm a call time.
      </p>
      <TextField
        id="enquiry-name"
        label="Full name"
        autoComplete="name"
        maxLength={80}
        value={contact.name}
        error={problems["enquiry-name"]}
        onChange={(event) =>
          setContact((current) => ({ ...current, name: event.target.value }))
        }
      />
      <PhoneField
        code={code}
        number={national}
        error={problems["enquiry-phone"]}
        onCode={setCode}
        onNumber={setNational}
      />
      <div className="ah-dates">
        <TextField
          id="callback-date"
          label="Preferred date"
          type="date"
          value={date}
          error={problems["callback-date"]}
          onChange={(event) => setDate(event.target.value)}
        />
        <SelectField
          id="callback-window"
          label="Preferred time"
          value={window}
          error={problems["callback-window"]}
          onChange={(event) =>
            setWindow(event.target.value as CallbackWindow | "")
          }
        >
          <option value="">No preference yet</option>
          {Object.entries(callbackWindows).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
      </div>
      <TextAreaField
        id="enquiry-message"
        label="Message"
        hint="Optional"
        maxLength={messageLimit}
        value={contact.message}
        error={problems["enquiry-message"]}
        onChange={(event) =>
          setContact((current) => ({ ...current, message: event.target.value }))
        }
      />
      <CheckField
        id="enquiry-consent"
        checked={contact.consent}
        error={problems["enquiry-consent"]}
        onChange={(value) =>
          setContact((current) => ({ ...current, consent: value }))
        }
      >
        Americco Holidays may use these details to reply to this callback
        request. They’re deleted after {retentionDays} days.
      </CheckField>
      <div className="enquiry-trap" aria-hidden="true">
        <label>
          Website
          <input ref={trap} name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state !== "idle" && state !== "sending" && failures[state] ? (
        <p className="ah-error" role="alert">
          {failures[state]}
        </p>
      ) : null}
      <LoadingButton busy={state === "sending"}>Request callback</LoadingButton>
    </form>
  );
}
