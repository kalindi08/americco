import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Photo } from "../home/photography";
import {
  formatPrice,
  plural,
  styleNames,
  type DestinationSummary,
  type PackageSummary,
} from "./model";

export function PackageCards({ list }: { list: PackageSummary[] }) {
  return (
    <ul className="holiday-grid">
      {list.map((item) => (
        <li key={item.slug} className="trip-card">
          <Link
            href={`/holidays/${item.slug}`}
            prefetch={false}
            className="card-action"
          >
            <span className="card-photo">
              {item.photo && <Photo name={item.photo.key} />}
            </span>
            <span className="trip-text">
              <span className="flex items-center gap-2 text-sm font-medium text-accent">
                <CalendarDays size={16} />
                {item.duration_days} days <span aria-hidden="true">·</span>
                {styleNames[item.style]}
              </span>
              <span className="trip-title">
                {item.title}
                <ArrowRight size={18} />
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {item.stops.join("  ·  ")}
              </span>
              {item.price && (
                <span className="card-price">
                  From {formatPrice(item.price)}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DestinationCards({ list }: { list: DestinationSummary[] }) {
  return (
    <ul className="destination-grid">
      {list.map((place) => (
        <li key={place.slug} className="trip-card">
          <Link
            href={`/destinations/${place.slug}`}
            prefetch={false}
            className="card-action"
          >
            <span className="card-photo">
              {place.photo && <Photo name={place.photo.key} />}
              <span className="place-title">
                {place.name}
                <ArrowRight size={18} />
              </span>
            </span>
            <span className="trip-text">
              <span className="text-sm font-medium text-accent">
                {place.country} <span aria-hidden="true">·</span> {place.region}
              </span>
              <span className="leading-relaxed">{place.summary}</span>
              <span className="text-sm text-muted-foreground">
                {plural(place.package_count, "holiday")}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
