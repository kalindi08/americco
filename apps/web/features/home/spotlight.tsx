"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { Photo } from "./photography";

const places = [
  { photo: "islands", label: "Phi Phi Islands, Thailand" },
  { photo: "mountains", label: "Zermatt, Switzerland" },
  { photo: "valley", label: "Cappadocia, Türkiye" },
] as const;

export function Spotlight() {
  const [index, setIndex] = useState(0);
  const place = places[index] ?? places[0];
  const move = (delta: number) =>
    setIndex((value) => (value + delta + places.length) % places.length);
  return (
    <section
      className="spotlight"
      aria-label="Destination photographs"
      aria-roledescription="carousel"
    >
      <div className="cover-photo">
        <Photo name={place.photo} />
      </div>
      <div className="container-page hero-content">
        <div className="hero-copy">
          <h1>
            See the world
            <br />
            <em>at your pace.</em>
          </h1>
          <p>Handpicked holidays across India and beyond.</p>
        </div>
        <div className="hero-controls">
          <div className="flex items-center gap-3">
            <button
              className="icon-control"
              aria-label="Previous photograph"
              onClick={() => move(-1)}
            >
              <ArrowLeft size={20} />
            </button>
            <button
              className="icon-control"
              aria-label="Next photograph"
              onClick={() => move(1)}
            >
              <ArrowRight size={20} />
            </button>
            <div className="hero-steps" aria-hidden="true">
              {places.map((item, i) => (
                <span
                  key={item.photo}
                  className={index === i ? "current" : undefined}
                />
              ))}
            </div>
          </div>
          <p aria-live="polite" aria-atomic="true" className="location">
            <MapPin size={17} />
            <span className="sr-only">
              {index + 1} of {places.length}.{" "}
            </span>
            {place.label}
          </p>
        </div>
      </div>
    </section>
  );
}
