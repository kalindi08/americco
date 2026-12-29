"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitEnquiry } from "./actions";
import {
  checkContact,
  emptyContact,
  messageLimit,
  retentionDays,
  type Contact,
  type EnquiryTrip,
  type Outcome,
} from "./model";

const failures: Partial<Record<Outcome, string>> = {
  invalid: "We couldn’t accept these details. Check them and try again.",
  limited: "Too many enquiries right now. Try again in a few minutes.",
  unavailable: "Enquiries are unavailable right now. Try again later.",
};

function focus(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

function Field({
  id,
  label,
  hint,
  problem,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  problem?: string;
  children: ReactNode;
}) {
  return (
    <div className="enquiry-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {problem ? (
        <p id={`${id}-problem`} className="enquiry-problem">
          {problem}
        </p>
      ) : (
        hint && <p id={`${id}-hint`}>{hint}</p>
      )}
    </div>
  );
}

export function EnquiryForm({
  trip,
  summary,
  preference = "",
  onBack,
  onClose,
}: {
  trip: EnquiryTrip;
  summary: string;
  preference?: string;
  onBack: () => void;
  onClose: () => void;
}) {
  const [contact, setContact] = useState<Contact>({
    ...emptyContact,
    message: preference,
  });
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState<Outcome | "idle" | "sending">("idle");
  const started = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const problems = checked ? checkContact(contact) : {};
  const update = (change: Partial<Contact>) =>
    setContact((current) => ({ ...current, ...change }));
  const described = (id: string, hint?: boolean) =>
    problems[id] ? `${id}-problem` : hint ? `${id}-hint` : undefined;

  useEffect(() => {
    started.current = Date.now();
    focus("enquiry-name");
  }, []);

  useEffect(() => {
    if (state === "received") focus("enquiry-done");
  }, [state]);

  async function send() {
    setChecked(true);
    const found = Object.keys(checkContact(contact));
    if (found[0]) return focus(found[0]);
    setState("sending");
    const outcome = await submitEnquiry(
      trip,
      contact,
      Date.now() - started.current,
      trap.current?.value ?? "",
    ).catch((): Outcome => "unavailable");
    setState(outcome);
  }

  if (state === "received")
    return (
      <div>
        <div id="enquiry-done" className="enquiry-done" tabIndex={-1}>
          <CircleCheck size={18} />
          <p>
            <b>Enquiry received</b>
            <span>
              In this preview nobody will contact you. Test details are deleted
              after {retentionDays} days.
            </span>
          </p>
        </div>
        <div className="dialog-actions">
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    );

  const failure = failures[state as Outcome];
  return (
    <form
      id="enquiry-form"
      aria-label="Your contact details"
      noValidate
      onSubmit={(e) => {
        // The dialog renders in a portal, but React still bubbles to the planner form.
        e.preventDefault();
        e.stopPropagation();
        void send();
      }}
    >
      <p className="enquiry-trip">{summary}</p>
      <p className="enquiry-note">
        Preview only: use test details. Nothing reaches our team yet.
      </p>
      <Field id="enquiry-name" label="Name" problem={problems["enquiry-name"]}>
        <input
          id="enquiry-name"
          autoComplete="name"
          maxLength={80}
          value={contact.name}
          aria-invalid={!!problems["enquiry-name"]}
          aria-describedby={described("enquiry-name")}
          onChange={(e) => update({ name: e.target.value })}
        />
      </Field>
      <Field
        id="enquiry-email"
        label="Email"
        problem={problems["enquiry-email"]}
      >
        <input
          id="enquiry-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          value={contact.email}
          aria-invalid={!!problems["enquiry-email"]}
          aria-describedby={described("enquiry-email")}
          onChange={(e) => update({ email: e.target.value })}
        />
      </Field>
      <Field
        id="enquiry-phone"
        label="Phone"
        hint="With country code, like +91 98765 43210"
        problem={problems["enquiry-phone"]}
      >
        <input
          id="enquiry-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          value={contact.phone}
          aria-invalid={!!problems["enquiry-phone"]}
          aria-describedby={described("enquiry-phone", true)}
          onChange={(e) => update({ phone: e.target.value })}
        />
      </Field>
      <fieldset className="cabin-choice enquiry-choice">
        <legend>Best way to reach you</legend>
        {(["email", "phone"] as const).map((way) => (
          <label key={way}>
            <input
              type="radio"
              name="enquiry-contact-by"
              checked={contact.contactBy === way}
              onChange={() => update({ contactBy: way })}
            />
            {way === "email" ? "Email" : "Phone"}
          </label>
        ))}
      </fieldset>
      <Field
        id="enquiry-message"
        label="Anything else? (optional)"
        hint={`Budget, hotel style or dates you can move · ${contact.message.length.toLocaleString("en-IN")}/${messageLimit.toLocaleString("en-IN")}`}
        problem={problems["enquiry-message"]}
      >
        <textarea
          id="enquiry-message"
          rows={3}
          maxLength={messageLimit}
          value={contact.message}
          aria-invalid={!!problems["enquiry-message"]}
          aria-describedby={described("enquiry-message", true)}
          onChange={(e) => update({ message: e.target.value })}
        />
      </Field>
      <div className="enquiry-consent">
        <label>
          <input
            id="enquiry-consent"
            type="checkbox"
            checked={contact.consent}
            aria-invalid={!!problems["enquiry-consent"]}
            aria-describedby={described("enquiry-consent")}
            onChange={(e) => update({ consent: e.target.checked })}
          />
          <span>
            Americco Holidays may use these details to reply to this enquiry.
            They’re deleted after {retentionDays} days.
          </span>
        </label>
        {problems["enquiry-consent"] && (
          <p id="enquiry-consent-problem" className="enquiry-problem">
            {problems["enquiry-consent"]}
          </p>
        )}
      </div>
      <div className="enquiry-trap" aria-hidden="true">
        <label>
          Website
          <input ref={trap} name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className="enquiry-failure" role="alert">
        {failure}
      </p>
      <div className="dialog-actions">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send enquiry"}
        </Button>
      </div>
    </form>
  );
}
