"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import AccordionGallery from "@/components/AccordionGallery";
import { Photo, type Photograph } from "./photography";

const places: { photo: Photograph; label: string }[] = [
  { photo: "islands", label: "Phi Phi Islands, Thailand" },
  { photo: "mountains", label: "Zermatt, Switzerland" },
  { photo: "valley", label: "Cappadocia, Türkiye" },
  { photo: "peru", label: "Machu Picchu, Peru" },
  { photo: "greece", label: "Santorini, Greece" },
  { photo: "vietnam", label: "Ha Long Bay, Vietnam" },
  { photo: "new-zealand", label: "Milford Sound, New Zealand" },
  { photo: "india", label: "Agra, India" },
  { photo: "canada", label: "Moraine Lake, Canada" },
  { photo: "cambodia", label: "Angkor Wat, Cambodia" },
  { photo: "morocco", label: "Chefchaouen, Morocco" },
  { photo: "austria", label: "Hallstatt, Austria" },
  { photo: "france", label: "Mont-Saint-Michel, France" },
  { photo: "egypt", label: "Giza, Egypt" },
  { photo: "spain", label: "Granada, Spain" },
  { photo: "jordan", label: "Petra, Jordan" },
  { photo: "tanzania", label: "Kilimanjaro, Tanzania" },
  { photo: "argentina", label: "Perito Moreno, Argentina" },
];

const accordionMs = 600;

export function Spotlight({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [changing, setChanging] = useState(false);
  const settle = useRef(0);
  const place = places[index] ?? places[0]!;
  const move = (delta: number) => {
    setIndex((value) => (value + delta + places.length) % places.length);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setChanging(false);
      return;
    }
    setChanging(true);
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => setChanging(false), accordionMs);
  };
  useEffect(() => () => window.clearTimeout(settle.current), []);
  return (
    <section className="spotlight" aria-labelledby="hero-title">
      <div className="cover-photo">
        <AccordionGallery
          index={index}
          labels={places.map((item) => item.label)}
          expandRatio={changing ? 0.52 : 1}
          duration={0.6}
          tilt={0}
          parallax={0}
          grayscale={changing}
          className={changing ? "is-changing" : ""}
        >
          {places.map((item, placeIndex) => (
            <Photo
              key={item.photo}
              name={item.photo}
              priority={placeIndex === 0}
              sizes="100vw"
            />
          ))}
        </AccordionGallery>
      </div>
      <div className="container-page hero-content">
        <div className="hero-top">
          <div className="hero-copy">
            <h1 id="hero-title">See the world at your pace</h1>
            <p>Handpicked holidays across India and beyond</p>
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
