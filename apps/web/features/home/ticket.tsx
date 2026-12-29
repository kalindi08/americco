"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeftRight, ChevronDown, type LucideIcon } from "lucide-react";
import {
  isPhotograph,
  Photo,
  photoSource,
  type Photograph,
} from "./photography";
import type { Place } from "../search/suggest";

const cityPhotos: Record<string, Photograph> = {
  "new-delhi": "india-delhi",
  goa: "india-goa",
  mumbai: "india-mumbai",
  udaipur: "india-udaipur",
  varanasi: "india-varanasi",
  jodhpur: "india-jodhpur",
  agra: "india-agra",
  srinagar: "india-kashmir",
  alappuzha: "india-kerala",
  phuket: "thailand",
  interlaken: "alpine",
  zermatt: "mountains",
  "new-york": "united-states-new-york",
  rome: "italy-rome",
  athens: "greece-athens",
  "tel-aviv": "israel-tel-aviv",
  jerusalem: "israel-jerusalem",
};
const slug = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "-");
export function placePhoto(
  place: Pick<Place, "city" | "country"> | undefined,
  fallback: Photograph,
) {
  if (!place) return fallback;
  const city = slug(place.city),
    country = slug(place.country);
  return (
    cityPhotos[city] ??
    [city, country + "-" + city, country].find(isPhotograph) ??
    fallback
  );
}

// Decode before replacing the previous layer, even on a slow connection.
export function Scenery({
  name,
  editing = false,
}: {
  name: Photograph;
  editing?: boolean;
}) {
  const [layers, setLayers] = useState<Photograph[]>([name]);
  const front = layers.at(-1)!;

  useEffect(() => {
    if (editing || front === name) return;
    const image = new Image();
    image.src = photoSource(name).url;
    let current = true;
    image
      .decode()
      .then(() => {
        if (current) setLayers([front, name]);
      })
      .catch(() => {
        /* Keep the last loaded scene. */
      });
    return () => {
      current = false;
    };
  }, [name, front, editing]);
  useEffect(() => {
    if (layers.length < 2) return;
    const timer = setTimeout(() => setLayers([front]), 380);
    return () => clearTimeout(timer);
  }, [layers, front]);
  return (
    <div className="ticket-scene" aria-hidden="true">
      {layers.map((key) => (
        <span key={key} data-photo={key}>
          <Photo name={key} decorative detail priority={false} />
        </span>
      ))}
    </div>
  );
}

export function Segments<T extends string>({
  options,
  label,
  selected,
  change,
  name,
}: {
  options: readonly T[];
  label: string;
  selected: T;
  change: (value: T) => void;
  name: string;
}) {
  return (
    <fieldset className="trip-kind">
      <legend className="sr-only">{label}</legend>
      {options.map((value) => (
        <label key={value}>
          <input
            type="radio"
            name={name}
            checked={selected === value}
            onChange={() => change(value)}
          />
          {value}
        </label>
      ))}
    </fieldset>
  );
}

export function RouteBridge({
  bus = false,
  reverse = false,
  label,
  onSwap,
}: {
  bus?: boolean;
  reverse?: boolean;
  label: string;
  onSwap: () => void;
}) {
  return (
    <div className="route-bridge">
      <svg
        viewBox="0 0 180 68"
        aria-hidden="true"
        className={reverse ? "is-reversed" : undefined}
      >
        <path
          d="M10 57 Q90 -12 170 57"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeDasharray="5 4"
          fill="none"
        />
        {[10, 170].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="57"
            r="5"
            fill="#fff8ef"
            stroke="currentColor"
            strokeWidth="2"
          />
        ))}
        {bus ? (
          <g className="coach">
            <g transform="translate(-29 -13)">
              <rect width="58" height="23" rx="5" fill="#064451" />
              <path d="M0 12H58V20Q57 23 53 23H4Q0 23 0 19Z" fill="#008482" />
              <path d="M1 14Q22 11 38 21Q20 14 1 18Z" fill="#eefcf8" />
              {[3, 12, 21, 30, 39, 48].map((x) => (
                <rect
                  key={x}
                  x={x}
                  y="3"
                  width="7"
                  height="8"
                  rx="1.4"
                  fill="#bde5eb"
                />
              ))}
              <rect
                x="48"
                y="10"
                width="7"
                height="11"
                rx="1.3"
                fill="#093c48"
              />
              {[11, 44].map((x) => (
                <circle
                  key={x}
                  cx={x}
                  cy="22"
                  r="3"
                  stroke="#072736"
                  strokeWidth="2"
                  fill="#c1cfd1"
                />
              ))}
            </g>
          </g>
        ) : (
          <g className="route-plane">
            <path
              d="M71 21L79 21 70 7H75L91 21H105Q114 24 105 27H91L75 41H70L79 27H71L65 33H62L65 24L62 15H65Z"
              fill="currentColor"
              transform="translate(-86 -24)"
            />
          </g>
        )}
      </svg>
      <button
        type="button"
        className="swap"
        aria-label={label}
        onClick={(event) => {
          // Mirror the animation time along with the curve so swapping never teleports the coach.
          const coach =
            event.currentTarget.parentElement?.querySelector(".coach");
          const animation = coach?.getAnimations()[0];
          const duration = animation?.effect?.getComputedTiming().duration;
          if (
            animation &&
            typeof duration === "number" &&
            duration > 0 &&
            typeof animation.currentTime === "number"
          ) {
            animation.currentTime =
              duration - (animation.currentTime % duration);
          }
          onSwap();
        }}
      >
        <ArrowLeftRight size={20} />
      </button>
    </div>
  );
}

export function TicketField({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="ticket-field">
      <Icon size={25} aria-hidden="true" />
      {children}
    </div>
  );
}
export function Preference({
  label,
  icon,
  value,
  change,
  choices,
  placeholder,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  change: (value: string) => void;
  choices: readonly string[];
  placeholder?: string;
}) {
  return (
    <TicketField icon={icon}>
      <label className="trip-cell ticket-choice">
        <span className="trip-label">{label}</span>
        <span className="trip-value" aria-hidden="true">
          {value || placeholder}
        </span>
        <select
          aria-label={label}
          value={value}
          onChange={(e) => change(e.target.value)}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {choices.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <ChevronDown size={17} aria-hidden="true" />
      </label>
    </TicketField>
  );
}
export function Nights({ start, end }: { start: string; end: string }) {
  const count = (Date.parse(end) - Date.parse(start)) / 86400000;
  return (
    <div className="nights">
      {count > 0 && (
        <span key={count}>
          {count} {count === 1 ? "night" : "nights"}
        </span>
      )}
    </div>
  );
}
