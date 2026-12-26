"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { revealEnquiry } from "./enquiry-actions";

type Detail = {
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  revealed: boolean;
};

export function EnquiryContact({
  id,
  initial,
  canReveal,
}: {
  id: string;
  initial: Detail;
  canReveal: boolean;
}) {
  const [item, setItem] = useState(initial);
  const [error, setError] = useState("");

  async function reveal() {
    setError("");
    const revealed = await revealEnquiry(id);
    if (!revealed) {
      setError("Contact details could not be revealed.");
      return;
    }
    setItem(revealed);
  }

  return (
    <>
      <dl className="staff-detail">
        <dt>Name</dt>
        <dd>{item.name}</dd>
        <dt>Email</dt>
        <dd>{item.email ?? "None"}</dd>
        <dt>Phone</dt>
        <dd>{item.phone ?? "None"}</dd>
        <dt>Message</dt>
        <dd>{item.message || "None"}</dd>
      </dl>
      {error && (
        <p className="staff-error" role="alert">
          {error}
        </p>
      )}
      {!item.revealed && canReveal && (
        <div className="staff-actions">
          <Button type="button" onClick={() => void reveal()}>
            Reveal contact details
          </Button>
        </div>
      )}
    </>
  );
}
