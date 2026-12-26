"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Photo } from "@/features/home/photography";
import type { PackageDetail } from "./model";

type Day = PackageDetail["itinerary"][number];

export function ItineraryTimeline({
  days,
  photoForDay,
}: {
  days: Day[];
  photoForDay?: (day: Day) => PackageDetail["photos"][number] | undefined;
}) {
  const [open, setOpen] = useState<number[]>(days[0] ? [days[0].day] : []);
  const allOpen = open.length === days.length && days.length > 0;

  function toggle(day: number) {
    setOpen((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day],
    );
  }

  return (
    <div className="itinerary-timeline">
      <div className="itinerary-toolbar">
        <button
          type="button"
          className="ah-quiet"
          onClick={() => setOpen(allOpen ? [] : days.map((item) => item.day))}
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <ol className="route-stops itinerary-days">
        {days.map((stop) => {
          const expanded = open.includes(stop.day);
          const photo = photoForDay?.(stop);
          return (
            <li key={stop.day}>
              <h3>
                <button
                  type="button"
                  className="itinerary-toggle"
                  aria-expanded={expanded}
                  aria-controls={`itinerary-day-${stop.day}`}
                  id={`itinerary-heading-${stop.day}`}
                  onClick={() => toggle(stop.day)}
                >
                  <span className="route-day">Day {stop.day}</span>
                  <b>{stop.title}</b>
                  <ChevronDown
                    size={18}
                    className={expanded ? "is-open" : undefined}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div
                id={`itinerary-day-${stop.day}`}
                role="region"
                aria-labelledby={`itinerary-heading-${stop.day}`}
                className={
                  expanded ? "itinerary-panel is-open" : "itinerary-panel"
                }
                aria-hidden={!expanded}
                inert={!expanded}
              >
                {stop.description ? <p>{stop.description}</p> : null}
                {photo ? (
                  <div className="itinerary-photo">
                    <Photo name={photo.key} />
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
