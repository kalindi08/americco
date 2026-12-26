"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckField, LoadingButton, TextField } from "@/features/form/fields";
import { subscribeNewsletter } from "./actions";

export function NewsletterForm({ enabled }: { enabled: boolean }) {
  const emailId = useId();
  const consentId = useId();
  const started = useRef(0);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [consentError, setConsentError] = useState("");
  const [status, setStatus] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    started.current = Date.now();
  }, []);

  if (!enabled)
    return (
      <p className="footer-note">
        Holiday updates stay closed until marketing consent and a mail provider
        are approved. Use the contact form for trip questions.
      </p>
    );

  return (
    <form
      className="footer-newsletter"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const nextEmail = !/^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$/.test(email.trim())
          ? "Enter a valid email address."
          : "";
        const nextConsent = consent
          ? ""
          : "Confirm that you want holiday updates by email.";
        setEmailError(nextEmail);
        setConsentError(nextConsent);
        if (nextEmail || nextConsent) return;
        setBusy(true);
        setStatus("");
        const result = await subscribeNewsletter(
          email,
          consent,
          Date.now() - started.current,
          website,
        );
        setBusy(false);
        if (result.outcome === "subscribed") {
          setStatus(
            "Your subscription is saved. No confirmation email was sent, because no mail provider is configured.",
          );
          setToken(result.token ?? "");
          setEmail("");
          setConsent(false);
          return;
        }
        if (result.outcome === "already") {
          setStatus("This email is already subscribed.");
          setToken("");
          return;
        }
        if (result.outcome === "limited") {
          setStatus("Too many attempts. Please try again later.");
          return;
        }
        setStatus("The subscription could not be saved. Please try again.");
      }}
    >
      <h2>Stay inspired</h2>
      <p>Get travel ideas and featured destinations in your inbox.</p>
      <div className="footer-honeypot" hidden>
        <label htmlFor={`${emailId}-website`}>Website</label>
        <input
          id={`${emailId}-website`}
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>
      <div className="footer-newsletter-row">
        <TextField
          id={emailId}
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          value={email}
          error={emailError}
          onChange={(event) => setEmail(event.target.value)}
        />
        <LoadingButton busy={busy}>
          {busy ? "Saving" : "Subscribe"}
        </LoadingButton>
      </div>
      <CheckField
        id={consentId}
        checked={consent}
        error={consentError}
        onChange={setConsent}
      >
        I agree to receive holiday updates from Americco Holidays. I can
        unsubscribe at any time.
      </CheckField>
      {status ? (
        <p className="footer-status" role="status">
          {status}
        </p>
      ) : null}
      {token ? (
        <p className="footer-note">
          Keep this unsubscribe code: <code>{token}</code>. Use it on the{" "}
          <a href="/newsletter/unsubscribe">unsubscribe page</a>.
        </p>
      ) : (
        <p className="footer-note">
          Already subscribed? Use your unsubscribe code on the{" "}
          <a href="/newsletter/unsubscribe">unsubscribe page</a>.
        </p>
      )}
    </form>
  );
}
