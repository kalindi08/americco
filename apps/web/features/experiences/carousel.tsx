"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Photo } from "@/features/home/photography";
import type { ExperienceCopy } from "./catalog";

export function ExperienceCarousel({ items }: { items: ExperienceCopy[] }) {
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
  }, [items.length]);

  function move(direction: -1 | 1) {
    const node = track.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>(".experience-card");
    const gap = Number.parseFloat(getComputedStyle(node).columnGap) || 16;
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

  return (
    <div className="experience-carousel">
      <div
        className={
          overflow ? "package-carousel-bar" : "package-carousel-bar is-fit"
        }
      >
        <p id={heading} className="sr-only">
          Explore by experience carousel
        </p>
        {overflow && (
          <div className="package-carousel-controls">
            <button
              type="button"
              className="tour-icon"
              aria-label="Previous experiences"
              disabled={!canPrev}
              onClick={() => move(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="tour-icon"
              aria-label="Next experiences"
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
        className="experience-carousel-track"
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
            event.target.closest("a,button")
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
      >
        {items.map((item, index) => (
          <Link
            key={item.slug}
            href={`/experiences/${item.slug}`}
            prefetch={false}
            className="experience-card"
          >
            <span className="experience-card-photo">
              <Photo
                name={item.photo}
                lazy={index > 3}
                priority={index < 4}
                sizes="(max-width:767px) 72vw, 18rem"
              />
            </span>
            <span className="experience-card-copy">
              <span className="experience-card-name">{item.name}</span>
              <span className="experience-card-more">
                Explore <ArrowRight size={16} />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
