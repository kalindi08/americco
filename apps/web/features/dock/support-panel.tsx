"use client";

import { PlanAction } from "@/features/plan/plan-action";
import Link from "next/link";

const faqs = [
  {
    question: "Can I book a holiday on this site?",
    answer:
      "No. This preview does not take payments or make reservations. FastMyTrip remains responsible for booking and payment once that handoff is approved.",
  },
  {
    question: "Why are some holidays labelled as samples?",
    answer:
      "The current itineraries are labelled samples. They have no live prices or availability.",
  },
  {
    question: "Where are the office addresses?",
    answer:
      "Street addresses, phone numbers and hours stay unpublished until the owner verifies them.",
  },
] as const;

export function SupportPanel({
  enquiries,
  onCall,
  onCallback,
  onPlan,
  onNavigate,
}: {
  enquiries: boolean;
  onCall?: () => void;
  onCallback: () => void;
  onPlan: () => void;
  onNavigate: () => void;
}) {
  return (
    <div className="dock-support">
      <p className="dock-dialog-copy">
        This panel answers published questions and opens the existing enquiry
        paths. No live chat agent is available.
      </p>
      <div className="faq-list help-faq">
        {faqs.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
      <div className="dock-support-actions">
        {onCall ? (
          <button type="button" className="text-action" onClick={onCall}>
            Call us
          </button>
        ) : null}
        {enquiries ? (
          <button type="button" className="quote-primary" onClick={onCallback}>
            Request callback
          </button>
        ) : null}
        <PlanAction onClick={onPlan} />
        <Link
          href="/contact"
          prefetch={false}
          className="text-action"
          onClick={onNavigate}
        >
          Contact
        </Link>
        <Link
          href="/help"
          prefetch={false}
          className="text-action"
          onClick={onNavigate}
        >
          Help
        </Link>
      </div>
    </div>
  );
}
