"use client";

import Link from "next/link";
import { HolidayEnquiryForm } from "@/features/enquiry/holiday-form";

export function PlanPanel({
  enquiries,
  places,
  onNavigate,
}: {
  enquiries: boolean;
  places: { value: string; label: string }[];
  onNavigate: () => void;
}) {
  if (!enquiries)
    return (
      <div className="dock-panel-copy">
        <p>
          The guided planning form is switched off in this environment. Open the
          customize page to review the published planning path.
        </p>
        <Link
          href="/customize"
          prefetch={false}
          className="quote-primary"
          onClick={onNavigate}
        >
          Plan a trip
        </Link>
      </div>
    );
  return <HolidayEnquiryForm kind="customize" destination="" places={places} />;
}
