import { isPhotograph, type Photograph } from "../home/photography";
import "./flight-art.css";

const landmarks: Record<string, Photograph> = {
  NAG: "deeksha",
  SGN: "skyline",
  ATQ: "india-amritsar",
  DEL: "india-delhi",
  BOM: "india-mumbai",
  DPS: "bali",
  DXB: "dubai",
  SXR: "india-kashmir",
  GOI: "india-goa",
  TLV: "israel-tel-aviv",
  AGR: "india-agra",
  JAI: "jaipur",
  JFK: "united-states-new-york",
  FCO: "italy-rome",
  ATH: "greece-athens",
};
export function airportPhoto(place?: {
  city: string;
  country: string;
  code: string;
}) {
  if (!place) return;
  const slug = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replaceAll(" ", "-");
  const city = slug(place.city);
  return (
    landmarks[place.code] ??
    [city, slug(place.country) + "-" + city].find(isPhotograph)
  );
}

export function FlightArc() {
  return (
    <svg aria-hidden="true" className="flight-arc" viewBox="0 0 200 60">
      <path
        className="arc-ink"
        d="M6 51 Q100 -18 194 51"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeDasharray="5 5"
        fill="none"
      />
      <g fill="currentColor">
        <circle cx="6" cy="51" r="3" />
        <circle cx="194" cy="51" r="3" />
        <path
          className="arc-jet"
          d="M-16 -6 L-11 -6 -5 -2 3 -2 -5 -14 -1 -14 10 -2 16 -2 Q22 0 16 2 L10 2 -1 14 -5 14 3 2 -5 2 -11 6 -16 6 -12 0Z"
        />
      </g>
    </svg>
  );
}
