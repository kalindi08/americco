"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  confirmStaffMfa,
  enrollStaff,
  loginStaff,
  type StaffOutcome,
} from "./actions";

const messages: Record<StaffOutcome, string> = {
  invalid: "Those details were not accepted. Check them and try again.",
  limited: "Too many attempts. Try again in a few minutes.",
  unavailable: "Staff sign-in is unavailable right now.",
  mfa: "",
  enroll: "",
};

export function StaffLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"password" | "mfa" | "enroll">("password");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const outcome = await loginStaff(email, password);
    setBusy(false);
    if (outcome === "enroll") {
      const enrolled = await enrollStaff();
      if (typeof enrolled === "string") {
        setError(messages[enrolled]);
        return;
      }
      setSecret(enrolled.secret);
      setStep("enroll");
      return;
    }
    if (outcome === "mfa") {
      setStep("mfa");
      return;
    }
    setError(messages[outcome]);
  }

  async function onCode(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const outcome = await confirmStaffMfa(code);
    setBusy(false);
    if (outcome === "ready") {
      router.replace("/admin");
      router.refresh();
      return;
    }
    setError(messages[outcome]);
  }

  if (step === "password")
    return (
      <form className="staff-form" onSubmit={(event) => void onPassword(event)}>
        <label htmlFor="staff-email">Email</label>
        <input
          id="staff-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <label htmlFor="staff-password">Password</label>
        <input
          id="staff-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={12}
          required
        />
        {error && (
          <p className="staff-error" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? "Checking…" : "Continue"}
        </Button>
      </form>
    );

  return (
    <form className="staff-form" onSubmit={(event) => void onCode(event)}>
      {step === "enroll" && (
        <p>
          Add this key to an authenticator app, then enter the six-digit code.
          The key is shown once.
          <code className="staff-secret">{secret}</code>
        </p>
      )}
      <label htmlFor="staff-code">Authenticator code</label>
      <input
        id="staff-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        value={code}
        onChange={(event) => setCode(event.target.value)}
        required
      />
      {error && (
        <p className="staff-error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Checking…" : "Verify"}
      </Button>
    </form>
  );
}
