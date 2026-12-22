"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "../home/photography";
import { PhotoCredit } from "./credit";
import type { GalleryPhoto } from "./model";

export function Gallery({
  place,
  photos,
}: {
  place: string;
  photos: GalleryPhoto[];
}) {
  const [shown, setShown] = useState<number | null>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const opener = useRef(0);
  const current = shown === null ? null : photos[shown];
  const move = (step: number) =>
    setShown((index) =>
      index === null ? index : (index + step + photos.length) % photos.length,
    );
  return (
    <>
      <ul className="gallery-grid">
        {photos.map((photo, index) => (
          <li key={photo.key}>
            <button
              type="button"
              className="gallery-thumb"
              ref={(node) => {
                thumbs.current[index] = node;
              }}
              onClick={() => {
                opener.current = index;
                setShown(index);
              }}
              aria-label={`Open photo ${index + 1} of ${photos.length}: ${photo.alt}`}
            >
              <Photo name={photo.key} lazy />
            </button>
          </li>
        ))}
      </ul>
      <DialogPrimitive.Root
        open={current !== null}
        onOpenChange={(open) => {
          if (!open) setShown(null);
        }}
      >
        <DialogPrimitive.Portal>
          <div className="dialog-shade" aria-hidden="true" />
          {current && shown !== null && (
            <DialogPrimitive.Content
              className="lightbox"
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                thumbs.current[opener.current]?.focus();
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") move(1);
                if (event.key === "ArrowLeft") move(-1);
              }}
            >
              <div className="lightbox-head">
                <DialogPrimitive.Title className="lightbox-title">
                  {place} photos
                </DialogPrimitive.Title>
                <span className="lightbox-count" aria-live="polite">
                  {shown + 1} of {photos.length}
                </span>
                <DialogPrimitive.Close
                  className="icon-control"
                  aria-label="Close"
                >
                  <X size={18} />
                </DialogPrimitive.Close>
              </div>
              <figure className="lightbox-figure">
                <div className="lightbox-photo">
                  <Photo name={current.key} detail />
                </div>
                <figcaption>
                  <DialogPrimitive.Description>
                    {current.caption ?? current.alt}
                  </DialogPrimitive.Description>
                  <PhotoCredit photo={current} className="lightbox-credit" />
                </figcaption>
              </figure>
              {photos.length > 1 && (
                <div className="lightbox-controls">
                  <button
                    type="button"
                    className="icon-control"
                    onClick={() => move(-1)}
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="icon-control"
                    onClick={() => move(1)}
                    aria-label="Next photo"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </DialogPrimitive.Content>
          )}
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
