"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { HolidayEnquiryForm } from "@/features/enquiry/holiday-form";
import { Photo } from "@/features/home/photography";
import { InclusionList } from "./inclusion-icons";
import { RouteCredit } from "./route-credit";
import { dayPhotos } from "./day-photos";
import { ItineraryTimeline } from "./itinerary-timeline";
import {
  durationLabel,
  formatPrice,
  referenceAmount,
  type PackageDetail,
  type PackageSummary,
} from "./model";
import { GroupRates } from "./group-rates";
import { loadPackagePreview } from "./preview-actions";

function countrySlug(path: string) {
  return path.split("/")[2] ?? "";
}

export function PackagePreview({
  item,
  onDismiss,
  onRestore,
}: {
  item: PackageSummary;
  onDismiss: () => void;
  onRestore: () => void;
}) {
  const [detail, setDetail] = useState<PackageDetail | null>(null);
  const [enquiries, setEnquiries] = useState<boolean | null>(null);
  const [status, setStatus] = useState<
    "loading" | "ok" | "missing" | "unavailable"
  >("loading");
  const [index, setIndex] = useState(0);
  const swipe = useRef<number | null>(null);
  const photos = detail?.photos.length
    ? detail.photos
    : item.photos.length
      ? item.photos
      : item.photo
        ? [item.photo]
        : [];
  const photo = photos[index] ?? photos[0];

  useEffect(() => {
    let live = true;
    void loadPackagePreview(item.slug).then((result) => {
      if (!live) return;
      setEnquiries(result.enquiries);
      if (result.state === "ok") {
        setDetail(result.data);
        setStatus("ok");
        return;
      }
      setStatus(result.state);
    });
    return () => {
      live = false;
    };
  }, [item.slug]);

  const country = countrySlug(item.destination.path);
  const enquire = `/contact?${new URLSearchParams({
    ...(country ? { destination: country } : {}),
    package: item.slug,
  })}`;

  return (
    <Dialog
      title={item.title}
      description={`${durationLabel(item.duration_days)} · ${item.destination.name}`}
      onDismiss={onDismiss}
      onRestore={onRestore}
      preview
    >
      <div className="package-preview">
        <div className="package-preview-main">
          <div
            className="package-preview-gallery"
            onPointerDown={(event) => {
              swipe.current = event.clientX;
            }}
            onPointerUp={(event) => {
              const origin = swipe.current;
              swipe.current = null;
              if (origin === null || photos.length < 2) return;
              const delta = event.clientX - origin;
              if (Math.abs(delta) < 36) return;
              setIndex((current) =>
                delta < 0
                  ? (current + 1) % photos.length
                  : (current - 1 + photos.length) % photos.length,
              );
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
          >
            {status === "loading" && !photo ? (
              <div
                className="skeleton package-preview-wait"
                aria-hidden="true"
              />
            ) : photo ? (
              <Photo name={photo.key} sizes="(max-width: 767px) 100vw, 36rem" />
            ) : (
              <p>Photograph unavailable</p>
            )}
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="tour-gallery-nav prev"
                  aria-label="Previous photograph"
                  onClick={() =>
                    setIndex(
                      (current) =>
                        (current - 1 + photos.length) % photos.length,
                    )
                  }
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="tour-gallery-nav next"
                  aria-label="Next photograph"
                  onClick={() =>
                    setIndex((current) => (current + 1) % photos.length)
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {photos.length > 1 && (
            <div
              className="package-preview-thumbs"
              aria-label="Gallery thumbnails"
            >
              {photos.map((entry, photoIndex) => (
                <button
                  key={`${entry.key}-${photoIndex}`}
                  type="button"
                  aria-label={`Show photograph ${photoIndex + 1}`}
                  aria-pressed={photoIndex === index}
                  className={photoIndex === index ? "is-active" : undefined}
                  onClick={() => setIndex(photoIndex)}
                >
                  <Photo name={entry.key} sizes="72px" />
                </button>
              ))}
            </div>
          )}
          <p className="tour-place">
            {(item.groupTour ? item.stops.slice(0, 4) : item.stops)
              .filter((stop, i) => stop !== item.stops[i - 1])
              .join(" · ")}
          </p>
          {item.groupTour && (
            <GroupRates tour={item.groupTour} slug={item.slug} />
          )}
          {status === "loading" ? (
            <div
              className="package-preview-skeleton"
              role="status"
              aria-label="Loading package preview"
            >
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line medium" />
              <span className="skeleton skeleton-line" />
            </div>
          ) : null}
          {detail ? (
            <>
              {detail.overview ? <p>{detail.overview}</p> : null}
              {detail.itinerary.length > 0 && (
                <>
                  <h3>Itinerary highlights</h3>
                  <ul className="package-preview-highlights">
                    {detail.itinerary.map((day) => (
                      <li key={day.day}>
                        Day {day.day}: {day.title}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {detail.inclusions.length > 0 && (
                <>
                  <h3>Included</h3>
                  <InclusionList items={detail.inclusions} />
                </>
              )}
              {detail.exclusions.length > 0 && (
                <>
                  <h3>Not included</h3>
                  <ul>
                    {detail.exclusions.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ul>
                </>
              )}
              <h3>Your itinerary</h3>
              <ItineraryTimeline
                days={detail.itinerary}
                photos={detail.photos}
              />
              {Array.from(
                new Set(dayPhotos(detail.itinerary, detail.photos)),
              ).map((name) =>
                name ? <RouteCredit name={name} key={name} /> : null,
              )}
            </>
          ) : null}
          {!item.groupTour && (detail || status !== "loading") ? (
            <p>
              {item.indication
                ? "Indicative · " +
                  referenceAmount(item.indication) +
                  " for a comparable trip. Request a quote for your dates."
                : item.price
                  ? "From " + formatPrice(item.price)
                  : "A starting price is not confirmed for this holiday."}
            </p>
          ) : null}
          <div className="tour-preview-actions">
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
        </div>
        <aside
          id="package-preview-quote"
          className="package-preview-form"
          aria-label="Request a quote"
        >
          {enquiries === null ? (
            <div
              className="package-preview-skeleton"
              role="status"
              aria-label="Loading quote form"
            >
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line medium" />
              <span className="skeleton skeleton-line" />
            </div>
          ) : enquiries ? (
            <HolidayEnquiryForm
              kind="package"
              destination={country}
              packageSlug={item.slug}
              packageTitle={item.title}
              packagePhoto={photos[0]?.key}
            />
          ) : (
            <p>
              Enquiries are switched off on this preview.{" "}
              <Link href={enquire} prefetch={false}>
                Open the contact page
              </Link>
            </p>
          )}
        </aside>
        <a
          href="#package-preview-quote"
          className="package-preview-cta quote-primary"
          onClick={(event) => {
            const target = document.getElementById("package-preview-quote");
            if (!target) return;
            event.preventDefault();
            const reduce = window.matchMedia(
              "(prefers-reduced-motion: reduce)",
            ).matches;
            target.scrollIntoView({
              behavior: reduce ? "auto" : "smooth",
              block: "start",
            });
            target
              .querySelector<HTMLElement>("input, select, textarea, button")
              ?.focus();
          }}
        >
          Request a quote
        </a>
      </div>
    </Dialog>
  );
}
