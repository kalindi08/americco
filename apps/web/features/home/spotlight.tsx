"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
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

const coverIntervalMs = 3500;
const wrap = (value: number) => (value + places.length) % places.length;

export function Spotlight({ children }: { children: ReactNode }) {
  const [{ index, previous }, setFrame] = useState({ index: 0, previous: 0 });
  const [request, setRequest] = useState({ target: 0, step: 1 });
  const cover = useRef<HTMLDivElement>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const place = places[index] ?? places[0]!;
  const move = useCallback((step: number) => {
    setRequest(({ target }) => ({ target: wrap(target + step), step }));
  }, []);

  // Never expose an undecoded photo or change its caption ahead of the pixels.
  useEffect(() => {
    if (request.target === index) return;
    const root = cover.current;
    const image = root?.querySelector<HTMLImageElement>(
      "[data-ag-pending] img",
    );
    if (!root || !image) return;
    let cancelled = false;
    // A hung image request must not freeze autoplay. Keep the good frame,
    // skip in the requested direction and stop when we wrap back to it.
    const skip = () => {
      if (cancelled) return;
      cancelled = true;
      move(request.step);
    };
    const deadline = window.setTimeout(skip, coverIntervalMs);
    const current = root.querySelector(".ag-panel--active");
    const settle =
      current?.getAnimations().map((animation) => animation.finished) ?? [];
    // Rapid taps share the current reveal. Only the last requested slide commits.
    Promise.all([image.decode(), Promise.allSettled(settle)]).then(() => {
      window.clearTimeout(deadline);
      if (!cancelled) setFrame({ index: request.target, previous: index });
    }, skip);
    return () => {
      cancelled = true;
      window.clearTimeout(deadline);
    };
  }, [index, request, move]);

  useEffect(() => {
    const element = cover.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Give the first photo its full interval once the curtain has lifted.
    const intro =
      document.querySelector<HTMLDialogElement>(".home-intro[open]");
    let visible = false;
    const update = () =>
      setAutoplay(
        visible && !intro?.open && !document.hidden && !motion.matches,
      );
    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    observer.observe(element);
    intro?.addEventListener("close", update);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      intro?.removeEventListener("close", update);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Give each photograph a full interval after manual navigation.
  useEffect(() => {
    if (!autoplay || keyboardFocus || request.target !== index) return;
    const timer = window.setTimeout(() => move(1), coverIntervalMs);
    return () => window.clearTimeout(timer);
  }, [autoplay, index, keyboardFocus, move, request.target]);

  return (
    <section className="spotlight" aria-labelledby="hero-title">
      <div ref={cover} className="cover-photo">
        <AccordionGallery
          index={index}
          previous={previous}
          pending={request.target}
          preload={autoplay && !keyboardFocus ? wrap(index + 1) : undefined}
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
            onFocus={(event) =>
              setKeyboardFocus(event.target.matches(":focus-visible"))
            }
            onBlur={() => setKeyboardFocus(false)}
          >
            <p
              aria-live={autoplay && !keyboardFocus ? "off" : "polite"}
              aria-atomic="true"
              className="location"
            >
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
