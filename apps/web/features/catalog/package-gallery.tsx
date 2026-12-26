"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Photo } from "../home/photography";
import type { Photo as PackagePhoto } from "./model";

export function PackageGallery({
  title,
  photos,
  priority = false,
  sizes = "(max-width:479px) 82vw, (max-width:767px) 46vw, (max-width:1439px) 31vw, 292px",
}: {
  title: string;
  photos: PackagePhoto[];
  priority?: boolean;
  sizes?: string;
}) {
  const label = useId();
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; left: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState<boolean[]>(() =>
    photos.map(() => false),
  );
  const count = photos.length;

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const images = [...node.querySelectorAll("img")];
    const mark = (position: number) =>
      setLoaded((current) => {
        if (current[position]) return current;
        const next = [...current];
        next[position] = true;
        return next;
      });
    images.forEach((img, position) => {
      if (img.complete) queueMicrotask(() => mark(position));
      else {
        img.addEventListener("load", () => mark(position), { once: true });
        img.addEventListener("error", () => mark(position), { once: true });
      }
    });
    const onScroll = () => {
      const width = node.clientWidth || 1;
      setIndex(Math.round(node.scrollLeft / width));
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, [photos]);

  function go(next: number) {
    const node = track.current;
    if (!node || count < 2) return;
    const clamped = (next + count) % count;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    node.scrollTo({
      left: clamped * node.clientWidth,
      behavior: reduce ? "auto" : "smooth",
    });
    setIndex(clamped);
    node.focus({ preventScroll: true });
  }

  return (
    <div
      className="tour-gallery"
      role="group"
      aria-roledescription="carousel"
      aria-labelledby={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          event.stopPropagation();
          go(index + 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          event.stopPropagation();
          go(index - 1);
        }
      }}
    >
      <p id={label} className="sr-only">
        Photographs of {title}
      </p>
      <div
        ref={track}
        className="tour-gallery-track"
        tabIndex={count > 1 ? 0 : undefined}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          const node = track.current;
          if (!node) return;
          node.setPointerCapture(event.pointerId);
          start.current = { x: event.clientX, left: node.scrollLeft };
        }}
        onPointerUp={(event) => {
          const node = track.current;
          const origin = start.current;
          start.current = null;
          if (!node || !origin || count < 2) return;
          const delta = event.clientX - origin.x;
          if (Math.abs(delta) < 36) return;
          go(delta < 0 ? index + 1 : index - 1);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        {count === 0 ? (
          <div className="tour-gallery-fallback">Photograph unavailable</div>
        ) : (
          photos.map((photo, photoIndex) => (
            <div
              className={
                loaded[photoIndex]
                  ? "tour-gallery-slide is-loaded"
                  : "tour-gallery-slide"
              }
              key={`${photo.key}-${photoIndex}`}
            >
              <Photo
                name={photo.key}
                priority={priority && photoIndex === 0}
                sizes={sizes}
              />
              {!loaded[photoIndex] && (
                <span className="tour-gallery-wait" aria-hidden="true" />
              )}
            </div>
          ))
        )}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            className="tour-gallery-nav prev"
            aria-label={`Previous photograph of ${title}`}
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="tour-gallery-nav next"
            aria-label={`Next photograph of ${title}`}
            onClick={() => go(index + 1)}
          >
            <ChevronRight size={18} />
          </button>
          <div className="tour-gallery-dots" aria-label="Photographs">
            {photos.map((photo, photoIndex) => (
              <button
                key={`${photo.key}-dot-${photoIndex}`}
                type="button"
                aria-label={`Photograph ${photoIndex + 1} of ${count}`}
                aria-pressed={photoIndex === index}
                className={photoIndex === index ? "is-active" : undefined}
                aria-current={photoIndex === index ? "true" : undefined}
                onClick={() => go(photoIndex)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
