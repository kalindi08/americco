"use client";

import { useId, useState } from "react";
import { LoadingButton, TextField } from "@/features/form/fields";
import { unsubscribeNewsletter } from "./actions";

export function UnsubscribeForm({ enabled }: { enabled: boolean }) {
  const id = useId();
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  if (!enabled)
    return (
      <p>
        Newsletter changes stay closed while marketing collection is switched
        off.
      </p>
    );
  return (
    <form
      className="ah-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (!/^[A-Za-z0-9_-]{16,128}$/.test(token.trim())) {
          setError("Enter the unsubscribe code from your subscription.");
          return;
        }
        setError("");
        setBusy(true);
        const result = await unsubscribeNewsletter(token);
        setBusy(false);
        if (result.outcome === "unsubscribed") {
          setStatus("This email is unsubscribed from holiday updates.");
          setToken("");
          return;
        }
        setStatus("That unsubscribe code could not be used.");
      }}
    >
      <TextField
        id={id}
        label="Unsubscribe code"
        value={token}
        error={error}
        autoComplete="off"
        onChange={(event) => setToken(event.target.value)}
      />
      <LoadingButton busy={busy}>
        {busy ? "Saving" : "Unsubscribe"}
      </LoadingButton>
      {status ? <p role="status">{status}</p> : null}
    </form>
  );
}
