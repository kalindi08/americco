"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { PackageSummary } from "./model";
import { TourPackageCard, type SampleActions } from "./tour-package-card";

export function PackageCollectionCarousel({
  list,
  sampleActions,
  label,
}: {
  sampleActions?: (item: PackageSummary, index: number) => SampleActions;
  list: PackageSummary[];
  label: string;
}) {
  const heading = useId();
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const overflow = canPrev || canNext;

  function measure() {
    const node = track.current;
    if (!node) return;
    setCanPrev(node.scrollLeft > 8);
    setCanNext(node.scrollLeft + node.clientWidth < node.scrollWidth - 8);
  }

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    queueMicrotask(measure);
    node.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      node.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [list.length]);

  function move(direction: -1 | 1) {
    const node = track.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>(".tour-card");
    const gap = Number.parseFloat(getComputedStyle(node).columnGap) || 24;
    const amount = card
      ? card.getBoundingClientRect().width + gap
      : node.clientWidth;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    node.scrollBy({
      left: direction * amount,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  if (list.length === 0) {
    return (
      <div className="catalog-notice" role="status">
        <p>No holidays in this collection yet.</p>
      </div>
    );
  }

  return (
    <div className="package-carousel">
      <div
        className={
          overflow ? "package-carousel-bar" : "package-carousel-bar is-fit"
        }
      >
        <p id={heading} className="sr-only">
          {label} carousel
        </p>
        {overflow && (
          <div className="package-carousel-controls">
            <button
              type="button"
              className="tour-icon"
              aria-label={`Previous ${label}`}
              disabled={!canPrev}
              onClick={() => move(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="tour-icon"
              aria-label={`Next ${label}`}
              disabled={!canNext}
              onClick={() => move(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      <div
        ref={track}
        className="package-carousel-track"
        tabIndex={0}
        role="region"
        aria-labelledby={heading}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            move(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            move(-1);
          }
        }}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          if (
            event.target instanceof Element &&
            event.target.closest("a,button,input,textarea,select")
          )
            return;
          const node = track.current;
          if (!node) return;
          drag.current = { x: event.clientX, left: node.scrollLeft };
          node.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const node = track.current;
          const origin = drag.current;
          if (!node || !origin) return;
          if (Math.abs(event.clientX - origin.x) < 8) return;
          node.scrollLeft = origin.left - (event.clientX - origin.x);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
      >
        {list.map((item, index) => (
          <TourPackageCard
            key={item.slug}
            sample={sampleActions?.(item, index)}
            item={item}
            index={index}
            priority={index === 0}
          />
        ))}
      </div>
    </div>
  );
}
