import { BRANCH_LAND, WORLD_LAND } from "./world";

const markers = [
  { iso2: "US", name: "United States", x: 228, y: 142 },
  { iso2: "GB", name: "United Kingdom", x: 494, y: 100 },
  { iso2: "KE", name: "Kenya", x: 606, y: 249 },
  { iso2: "IN", name: "India", x: 719, y: 189 },
  { iso2: "SG", name: "Singapore", x: 788, y: 246 },
] as const;

export function OfficeMap() {
  return (
    <figure className="office-map">
      <svg
        viewBox="0 0 1000 500"
        role="img"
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
          {markers.map((marker) =>
            BRANCH_LAND[marker.iso2] ? (
              <path key={marker.iso2} d={BRANCH_LAND[marker.iso2]} />
            ) : null,
          )}
        </g>
        {markers.map((marker) => (
          <g key={marker.iso2} transform={`translate(${marker.x} ${marker.y})`}>
            <circle r="7" className="office-marker" />
            <circle r="2.5" className="office-marker-core" />
            <text x="12" y="4">
              {marker.name}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="office-map-note">
        Natural Earth country outlines. Markers show FastMyTrip branch
        countries, not street addresses.
      </figcaption>
    </figure>
  );
}
