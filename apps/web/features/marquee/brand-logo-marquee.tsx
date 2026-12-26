"use client";

import { useEffect, useState } from "react";
import LogoLoop, { type LogoItem } from "@/components/LogoLoop";
import "./marquee.css";

export type BrandLogoItem = {
  id: string;
  name: string;
  src: string;
  alt: string;
  href?: string;
};

export function BrandLogoMarquee({
  items,
  label,
  speed = 42,
  direction = "left",
  variant = "affiliation",
}: {
  items: BrandLogoItem[];
  label: string;
  speed?: number;
  direction?: "left" | "right";
  variant?: "affiliation" | "payment";
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  if (!items.length) return null;

  const logos: LogoItem[] = items.map((item) => ({
    title: item.name,
    ariaLabel: item.alt,
    node: item.name,
  }));
  const payment = variant === "payment";

  return (
    <div
      className={
        payment
          ? "brand-logo-marquee brand-logo-marquee--payment"
          : "brand-logo-marquee"
      }
      data-paused={hidden ? "true" : undefined}
    >
      <LogoLoop
        logos={logos}
        direction={direction}
        speed={speed}
        hoverSpeed={0}
        pauseOnHover
        paused={hidden}
        fadeOut
        intro={false}
        draggable={false}
        tabIndex={0}
        ariaLabel={label}
        renderItem={(_item, key) => {
          const [copy, indexText] = key.split("-");
          const source = items[Number(indexText)];
          if (!source) return null;
          const duplicate = copy !== (direction === "right" ? "1" : "0");
          const image = (
            // Local affiliation marks keep their own proportions.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={source.src}
              alt={duplicate ? "" : source.alt}
              width={payment ? 96 : 160}
              height={payment ? 28 : 48}
            />
          );
          if (!source.href || duplicate)
            return <span className="brand-logo-plate">{image}</span>;
          return (
            <a className="brand-logo-plate" href={source.href} rel="noreferrer">
              {image}
            </a>
          );
        }}
      />
    </div>
  );
}
