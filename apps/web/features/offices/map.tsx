"use client";

import { BRANCH_LAND, WORLD_LAND } from "./world";

export const officeMarkers = [
  { iso2: "US", name: "United States", x: 228, y: 142 },
  { iso2: "GB", name: "United Kingdom", x: 494, y: 100 },
  { iso2: "KE", name: "Kenya", x: 606, y: 249 },
  { iso2: "IN", name: "India", x: 719, y: 189 },
  { iso2: "SG", name: "Singapore", x: 788, y: 246 },
] as const;

export function OfficeMap({
  selected,
  onSelect,
}: {
  selected?: string;
  onSelect?: (iso2: string) => void;
}) {
  const interactive = Boolean(onSelect);
  return (
    <figure className="office-map">
      <svg
        viewBox="0 0 1000 500"
        role={interactive ? "group" : "img"}
        aria-labelledby="office-map-title office-map-desc"
      >
        <title id="office-map-title">World map of FastMyTrip branches</title>
        <desc id="office-map-desc">
          FastMyTrip branch countries: India, United States, United Kingdom,
          Singapore and Kenya.
        </desc>
        <rect width="1000" height="500" fill="transparent" />
        <g className="office-land">
          {WORLD_LAND.map((d, index) => (
            <path key={index} d={d} />
          ))}
        </g>
        <g className="office-branch-land">
          {officeMarkers.map((marker) =>
            BRANCH_LAND[marker.iso2] ? (
              <path
                key={marker.iso2}
                d={BRANCH_LAND[marker.iso2]}
                className={selected === marker.iso2 ? "is-selected" : undefined}
              />
            ) : null,
          )}
        </g>
        {officeMarkers.map((marker) => {
          const body = (
            <>
              <circle r="7" className="office-marker" />
              <circle r="2.5" className="office-marker-core" />
              <text x="12" y="4">
                {marker.name}
              </text>
            </>
          );
          return interactive ? (
            <g
              key={marker.iso2}
              transform={`translate(${marker.x} ${marker.y})`}
              className={
                selected === marker.iso2
                  ? "office-pin is-selected"
                  : "office-pin"
              }
              role="button"
              tabIndex={0}
              aria-pressed={selected === marker.iso2}
              aria-label={marker.name}
              onClick={() => onSelect?.(marker.iso2)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect?.(marker.iso2);
                }
              }}
            >
              {body}
            </g>
          ) : (
            <g
              key={marker.iso2}
              transform={`translate(${marker.x} ${marker.y})`}
            >
              {body}
            </g>
          );
        })}
      </svg>
      <figcaption className="office-map-note">
        Natural Earth country outlines. Markers show FastMyTrip branch
        countries, not street addresses.
      </figcaption>
    </figure>
  );
}
