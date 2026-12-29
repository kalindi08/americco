"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
  const [shown, setShown] = useState(false);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"password" | "mfa" | "enroll">("password");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (step !== "password") {
        const outcome = await confirmStaffMfa(code);
        if (outcome === "ready") {
          router.replace("/admin");
          router.refresh();
        } else setError(messages[outcome]);
        return;
      }
      const outcome = await loginStaff(email, password);
      if (outcome === "mfa" || outcome === "enroll") {
        setPassword("");
        setShown(false);
        if (outcome === "enroll") {
          const enrolled = await enrollStaff();
          if (typeof enrolled === "string") {
            setError(messages[enrolled]);
            return;
          }
          setSecret(enrolled.secret);
        }
        setStep(outcome);
      } else setError(messages[outcome]);
    } catch {
      setError(messages.unavailable);
    } finally {
      setBusy(false);
    }
  }

  if (step === "password")
    return (
      <form className="staff-form" onSubmit={(event) => void submit(event)}>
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
        <div className="staff-password">
          <input
            id="staff-password"
            type={shown ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={12}
            required
          />
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
          >
            {shown ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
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
    <form className="staff-form" onSubmit={(event) => void submit(event)}>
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
