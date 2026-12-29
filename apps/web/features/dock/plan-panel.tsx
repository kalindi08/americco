"use client";

import { PlanAction } from "@/features/plan/plan-action";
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
        <PlanAction href="/customize" onClick={onNavigate} />
      </div>
    );
  return <HolidayEnquiryForm kind="customize" destination="" places={places} />;
}
