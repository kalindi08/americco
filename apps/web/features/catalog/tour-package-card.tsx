"use client";

import Link from "next/link";
import { ArrowRight, Heart, Share2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Photo } from "../home/photography";
import { InclusionList } from "./inclusion-icons";
import {
  brochureAmount,
  durationLabel,
  formatPrice,
  referenceAmount,
  styleNames,
  type PackageSummary,
} from "./model";
import { PackageGallery } from "./package-gallery";
import { PackagePreview } from "./package-preview";
import { readWishlist, subscribeWishlist, toggleWishlist } from "./wishlist";

function countrySlug(path: string) {
  return path.split("/")[2] ?? "";
}

function enquireHref(item: PackageSummary) {
  const country = countrySlug(item.destination.path);
  const query = new URLSearchParams();
  if (country) query.set("destination", country);
  query.set("package", item.slug);
  return `/contact?${query}`;
}

function placeLine(item: PackageSummary) {
  return item.destination.name === item.destination.country
    ? item.destination.name
    : `${item.destination.name}, ${item.destination.country}`;
}

function routeStops(stops: string[]) {
  const unique = stops.filter((stop, index) => stop !== stops[index - 1]);
  const places = unique.filter(
    (stop) =>
      !/^(depart|travel)\b/i.test(stop) &&
      !/\b(at leisure|countryside|lakeshore|walks|old city|lanes)\b/i.test(
        stop,
      ),
  );
  return (places.length ? places : unique).slice(0, 4);
}

export type SampleActions = {
  saved: boolean;
  toggle: () => void;
  open: (source: HTMLButtonElement) => void;
};

export function TourPackageCard({
  sample,
  item,
  index = 0,
  priority = false,
}: {
  sample?: SampleActions;
  item: PackageSummary;
  index?: number;
  priority?: boolean;
}) {
  const card = useRef<HTMLElement>(null);
  const preview = useRef<HTMLButtonElement>(null);
  const shortlisted = useSyncExternalStore(
    (onStoreChange) => subscribeWishlist(() => onStoreChange()),
    () => readWishlist().includes(item.slug),
    () => false,
  );
  const saved = sample?.saved ?? shortlisted;
  const [note, setNote] = useState("");
  const [copyUrl, setCopyUrl] = useState("");
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const photos = item.photos.length
    ? item.photos
    : item.photo
      ? [item.photo]
      : [];
  const inclusions = item.groupTour?.programme ?? item.inclusions.slice(0, 4);
  const route = routeStops(item.stops);
  const enquire = enquireHref(item);

  useEffect(() => {
    const node = card.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  async function sharePackage() {
    const url = `${window.location.origin}/holidays/${item.slug}`;
    setCopyUrl("");
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
        setNote("Share sheet opened");
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("Package link copied");
      return;
    } catch {
      /* Clipboard permission can be denied; try a selectable fallback. */
    }
    const field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.className = "tour-copy";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (copied) {
      setCopyUrl("");
      setNote("Package link copied");
      return;
    }
    setCopyUrl(url);
    setNote("Copy this package link");
  }

  return (
    <article
      ref={card}
      className={["tour-card", entered && "is-in", sample && "trip-card"]
        .filter(Boolean)
        .join(" ")}
      data-index={index}
      data-restore-id={item.slug}
    >
      <div className="tour-card-media">
        {sample && item.photo ? (
          <button
            type="button"
            className="card-photo card-action"
            aria-label={"Preview " + item.title}
            onClick={(event) => sample.open(event.currentTarget)}
          >
            <Photo name={item.photo.key} lazy decorative />
          </button>
        ) : (
          <PackageGallery
            title={item.title}
            photos={photos}
            priority={priority}
          />
        )}
        <p className="tour-duration">{durationLabel(item.duration_days)}</p>
        <div className="tour-card-tools">
          <button
            type="button"
            className={saved ? "tour-icon is-saved" : "tour-icon"}
            aria-pressed={saved}
            aria-label={
              saved
                ? `Remove ${item.title} from saved holidays`
                : `Save ${item.title}`
            }
            onClick={() => {
              if (sample) sample.toggle();
              else toggleWishlist(item.slug);
              setNote(saved ? "Removed from saved holidays" : "Saved holiday");
            }}
          >
            <Heart size={18} fill={saved ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            className="tour-icon"
            aria-label={`Share ${item.title}`}
            onClick={() => void sharePackage()}
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>
      <div className="tour-card-body">
        <p className="tour-place">
          {item.groupTour ? "Americco group tour" : placeLine(item)}
        </p>
        {route.length > 0 && (
          <ol className="tour-route" aria-label="Travel route">
            {route.slice(0, 4).map((stop) => (
              <li key={stop}>{stop}</li>
            ))}
          </ol>
        )}
        <h3 className="trip-title">
          <Link href={`/holidays/${item.slug}`} prefetch={false}>
            {item.title}
          </Link>
        </h3>
        <p className="tour-style">
          {item.groupTour
            ? "Pilgrimage · Dates on request"
            : styleNames[item.style]}
        </p>
        <InclusionList items={inclusions} />
        <p className="tour-price">
          {item.groupTour ? (
            <>
              <span>{brochureAmount(item.groupTour.adultINR)} / adult</span>
              <small>
                {brochureAmount(item.groupTour.childINR)} / child under 12
              </small>
              <small>
                Brochure rates
                {item.groupTour.groupSize
                  ? " · Group of " + item.groupTour.groupSize
                  : ""}
              </small>
            </>
          ) : item.indication ? (
            <>
              <span>{referenceAmount(item.indication)}</span>
              <small>
                Indicative
                {item.indication.duration_days
                  ? " · " + item.indication.duration_days + "-day comparison"
                  : " · market comparison"}
              </small>
            </>
          ) : item.price ? (
            <>
              From <span>{formatPrice(item.price)}</span>
            </>
          ) : (
            <Link href={enquire} prefetch={false}>
              Request a quote
            </Link>
          )}
        </p>
        <div className="tour-actions">
          <button
            ref={preview}
            type="button"
            className="tour-quiet"
            onClick={(event) =>
              sample ? sample.open(event.currentTarget) : setOpen(true)
            }
          >
            Quick view
          </button>
          <Link
            href={`/holidays/${item.slug}`}
            prefetch={false}
            className="tour-primary"
          >
            View itinerary <ArrowRight size={16} />
          </Link>
          <Link href={enquire} prefetch={false} className="tour-enquire">
            Enquire
          </Link>
        </div>
        <p className={note ? "tour-note" : "sr-only"} aria-live="polite">
          {note}
        </p>
        {copyUrl ? (
          <input
            className="tour-copy-field"
            readOnly
            value={copyUrl}
            aria-label={`Link for ${item.title}`}
            onFocus={(event) => event.currentTarget.select()}
          />
        ) : null}
      </div>
      {open && (
        <PackagePreview
          item={item}
          onDismiss={() => setOpen(false)}
          onRestore={() => preview.current?.focus()}
        />
      )}
    </article>
  );
}
