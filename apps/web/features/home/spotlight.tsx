"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { Photo } from "./photography";

const places = [
  { photo: "islands", label: "Phi Phi Islands, Thailand" },
  { photo: "mountains", label: "Zermatt, Switzerland" },
  { photo: "valley", label: "Cappadocia, Türkiye" },
] as const;

export function Spotlight({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const place = places[index] ?? places[0];
  const move = (delta: number) =>
    setIndex((value) => (value + delta + places.length) % places.length);
  return (
    <section className="spotlight" aria-labelledby="hero-title">
      <div className="cover-photo">
        <Photo name={place.photo} />
      </div>
      <div className="container-page hero-content">
        <div className="hero-top">
          <div className="hero-copy">
            <h1 id="hero-title">
              See the world <em>at your pace.</em>
            </h1>
            <p>Handpicked holidays across India and beyond.</p>
          </div>
          <div
            className="hero-controls"
            role="group"
            aria-label="Background photograph"
          >
            <p aria-live="polite" aria-atomic="true" className="location">
              <MapPin size={16} />
              <span className="sr-only">
                Photo {index + 1} of {places.length}:{" "}
              </span>
              {place.label}
            </p>
            <button
              type="button"
              className="icon-control"
              aria-label="Previous photograph"
              onClick={() => move(-1)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              className="icon-control"
              aria-label="Next photograph"
              onClick={() => move(1)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
