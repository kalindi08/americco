"use client";

import { Children, type ReactNode } from "react";
import "./AccordionGallery.css";

type GalleryProps = {
  index: number;
  previous: number;
  pending: number;
  preload?: number;
  children: ReactNode;
};

export default function AccordionGallery({
  index,
  previous,
  pending,
  preload,
  children,
}: GalleryProps) {
  // Keep stable slots so the staged <picture> survives promotion. The previous
  // image remains opaque beneath the reveal, even when taps arrive in a burst.
  const staged = pending === index ? preload : pending;
  return (
    <div className="accordion-gallery" aria-hidden="true">
      {Children.map(children, (photo, i) => {
        const active = i === index;
        const outgoing = !active && i === previous;
        return (
          <div
            className={active ? "ag-panel ag-panel--active" : "ag-panel"}
            data-ag-index={i}
            data-ag-outgoing={outgoing || undefined}
            data-ag-pending={(pending !== index && i === pending) || undefined}
            hidden={!active && !outgoing}
          >
            {(active || outgoing || i === staged) && photo}
          </div>
        );
      })}
    </div>
  );
}
