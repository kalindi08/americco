"use client";

import { useState } from "react";
import LogoLoop, { type LogoItem } from "@/components/LogoLoop";
import "./marquee.css";

export type BrandLogoItem = {
  id: string;
  name: string;
  src: string;
  alt: string;
  href?: string;
};

export type MembershipName = Pick<BrandLogoItem, "id" | "name" | "alt">;

export function BrandLogoMarquee({
  items,
  label,
  speed = 42,
  direction = "left",
  variant = "affiliation",
}: {
  items: (BrandLogoItem | MembershipName)[];
  label: string;
  speed?: number;
  direction?: "left" | "right";
  variant?: "affiliation" | "payment";
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const visible = items.filter(
    (item) => !("src" in item) || !failed.includes(item.src),
  );
  if (!visible.length) return null;

  const logos: LogoItem[] = visible.map((item) => ({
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
    >
      <LogoLoop
        logos={logos}
        direction={direction}
        speed={speed}
        hoverSpeed={0}
        pauseOnHover
        fadeOut
        intro={false}
        draggable={false}
        tabIndex={0}
        ariaLabel={label}
        renderItem={(_item, key) => {
          const [copy, indexText] = key.split("-");
          const source = visible[Number(indexText)];
          if (!source) return null;
          const duplicate = copy !== (direction === "right" ? "1" : "0");
          if (!("src" in source)) {
            return (
              <span className="brand-membership" title={source.alt}>
                <span aria-hidden="true">{source.name}</span>
                <span className="sr-only">{source.alt}</span>
              </span>
            );
          }
          const image = (
            // Local affiliation marks keep their own proportions.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={source.src}
              onError={() =>
                setFailed((list) =>
                  list.includes(source.src) ? list : [...list, source.src],
                )
              }
              alt={duplicate ? "" : source.alt}
              width={payment ? 96 : 160}
              height={payment ? 28 : 48}
            />
          );
          if (!source.href)
            return <span className="brand-logo-plate">{image}</span>;
          return (
            <a
              className="brand-logo-plate"
              href={source.href}
              tabIndex={duplicate ? -1 : undefined}
              rel="noreferrer"
            >
              {image}
            </a>
          );
        }}
      />
    </div>
  );
}
