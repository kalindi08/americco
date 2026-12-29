"use client";
import { useState, useRef, useEffect } from "react";
import { Photo, type Photograph } from "../home/photography";

// Keep the previous responsive picture until the browser has decoded its replacement.
export function Scene({
  name,
  sizes,
  priority = false,
}: {
  name: Photograph;
  sizes: string;
  priority?: boolean;
}) {
  const [current, setCurrent] = useState(name);
  const [failed, setFailed] = useState<Photograph>();
  const incoming = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (current === name) return;
    const node = incoming.current;
    const image = node?.querySelector("img");
    if (!node || !image) return;
    let cancelled = false;
    image
      .decode()
      .then(async () => {
        if (cancelled) return;
        if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
          const fade = node.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 400,
            fill: "forwards",
          });
          await fade.finished.catch(() => {});
        }
        if (!cancelled) {
          setCurrent(name);
          setFailed(undefined);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(name);
      });
    return () => {
      cancelled = true;
    };
  }, [name, current]);
  return (
    <div className="ticket-scene" aria-hidden="true">
      {failed !== name && (
        <span
          key={current}
          data-photo={current}
          onErrorCapture={() => setFailed(current)}
        >
          <Photo name={current} decorative sizes={sizes} priority={priority} />
        </span>
      )}
      {name !== current && failed !== name && (
        <span
          key={name}
          data-photo={name}
          ref={incoming}
          className="incoming-scene"
        >
          <Photo name={name} decorative priority={false} sizes={sizes} />
        </span>
      )}
    </div>
  );
}
