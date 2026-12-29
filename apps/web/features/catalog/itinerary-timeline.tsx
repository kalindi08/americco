"use client";

import {
  ChevronDown,
  MapPin,
  Utensils,
  BedDouble,
  Car,
  Compass,
} from "lucide-react";
import { useState, useId, useRef, useLayoutEffect } from "react";
import { Photo } from "@/features/home/photography";
import type { PackageDetail } from "./model";

import { dayPhotos } from "./day-photos";
import "./itinerary.css";
type Day = PackageDetail["itinerary"][number];

export function ItineraryTimeline({
  days,
  photos = [],
}: {
  days: Day[];
  photos?: PackageDetail["photos"];
}) {
  const group = useId();
  const [open, setOpen] = useState<number[]>(days[0] ? [days[0].day] : []);
  const allOpen = open.length === days.length && days.length > 0;

  const images = dayPhotos(days, photos);
  const list = useRef<HTMLOListElement>(null);
  const before = useRef(
    new Map<HTMLElement, { height: number; photo?: DOMRect; top: number }>(),
  );
  function change(next: number[]) {
    const cards = list.current?.querySelectorAll<HTMLElement>(":scope>li");
    if (
      cards &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.top > window.innerHeight + 200 || rect.bottom < -200) continue;
        before.current.set(card, {
          height: rect.height,
          top: rect.top,
          photo: card.querySelector(".day-photo")?.getBoundingClientRect(),
        });
      }
    }
    setOpen(next);
  }
  useLayoutEffect(() => {
    const transitions = Array.from(before.current, ([card, from]) => {
      const photo = card.querySelector<HTMLElement>(".day-photo");
      card.getAnimations().forEach((a) => a.cancel());
      photo?.getAnimations().forEach((a) => a.cancel());
      return { card, from, photo };
    }).map((item) => ({
      ...item,
      rect: item.card.getBoundingClientRect(),
      to: item.photo?.getBoundingClientRect(),
    }));
    before.current.clear();
    transitions.forEach(({ card, from, photo, rect, to }, i) => {
      if (rect.height === from.height) return;
      const timing = {
        duration: 350,
        easing: "cubic-bezier(.2,.7,.3,1)",
        delay: Math.min(i, 4) * 40,
        fill: "backwards" as const,
      };
      card.animate(
        [
          { height: from.height + "px", overflow: "clip" },
          { height: rect.height + "px", overflow: "clip" },
        ],
        timing,
      );
      if (photo && to && from.photo && to.width && to.height) {
        const x = from.photo.x - to.x;
        const y = from.photo.y - from.top - (to.y - rect.y);
        photo.animate(
          [
            {
              transform:
                "translate(" +
                x +
                "px," +
                y +
                "px) scale(" +
                from.photo.width / to.width +
                "," +
                from.photo.height / to.height +
                ")",
            },
            { transform: "none" },
          ],
          timing,
        );
      }
    });
  }, [open]);
  if (!days.length) return <p>Day details are currently unavailable.</p>;
  return (
    <div className="itinerary-timeline">
      <div className="itinerary-toolbar">
        <button
          type="button"
          className="ah-quiet"
          onClick={() => change(allOpen ? [] : days.map((item) => item.day))}
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <ol className="day-list" ref={list}>
        {days.map((stop, index) => {
          const expanded = open.includes(stop.day);
          const photo = images[index];
          return (
            <li key={stop.day} data-open={expanded}>
              <h3>
                <button
                  type="button"
                  className="itinerary-toggle"
                  aria-expanded={expanded}
                  aria-controls={`itinerary-day-${group}-${stop.day}`}
                  id={`itinerary-heading-${group}-${stop.day}`}
                  onClick={() =>
                    change(
                      expanded
                        ? open.filter((d) => d !== stop.day)
                        : [...open, stop.day],
                    )
                  }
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
              {photo && (
                <div
                  className="day-photo"
                  onErrorCapture={(event) => {
                    event.currentTarget.dataset.failed = "true";
                  }}
                >
                  <Photo
                    name={photo}
                    lazy
                    sizes="(max-width:640px) 88vw, 390px"
                  />
                </div>
              )}
              <div
                id={`itinerary-day-${group}-${stop.day}`}
                role="region"
                aria-labelledby={`itinerary-heading-${group}-${stop.day}`}
                className="day-description"
                aria-hidden={!expanded}
                inert={!expanded}
              >
                {stop.location ? (
                  <p className="day-location">
                    <MapPin size={16} />
                    {stop.location}
                  </p>
                ) : null}
                {stop.description ? <p>{stop.description}</p> : null}
                {stop.activities && stop.activities.length > 0 ? (
                  <ul>
                    {stop.activities.map((item) => (
                      <li key={item}>
                        {/transfer|drive|taxi|car ride/i.test(item) ? (
                          <Car />
                        ) : (
                          <Compass />
                        )}
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {stop.optional_activities?.map((activity) => (
                  <p key={activity}>Optional · {activity}</p>
                ))}
                {stop.meals && (
                  <p>
                    <Utensils /> Meals · {stop.meals}
                  </p>
                )}
                {stop.accommodation && (
                  <p>
                    <BedDouble /> Stay · {stop.accommodation}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
