"use client";

import { useEffect, useState, useRef } from "react";

export function SectionNav({
  items,
}: {
  items: { id: string; label: string }[];
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  const bar = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const nodes = items
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;
    let frame = 0;
    function measure() {
      frame = 0;
      const current =
        nodes.filter((n) => n.getBoundingClientRect().top <= 90).at(-1) ??
        nodes[0];
      if (current) setActive(current.id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, [items]);
  useEffect(() => {
    const strip = bar.current;
    const link = strip?.querySelector<HTMLElement>("a.is-active");
    if (!strip || !link) return;
    function move() {
      if (!strip || !link) return;
      strip.style.setProperty("--tab-start", link.offsetLeft + "px");
      strip.style.setProperty("--tab-width", link.offsetWidth + "px");
      strip.scrollTo({
        left: link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
    const observer = new ResizeObserver(move);
    observer.observe(strip);
    observer.observe(link);
    move();
    return () => observer.disconnect();
  }, [active]);
  return (
    <nav className="detail-sections" aria-label="Holiday sections">
      <ol ref={bar}>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={item.id === active ? "is-active" : undefined}
              aria-current={item.id === active ? "location" : undefined}
              onClick={(event) => {
                const target = document.getElementById(item.id);
                if (!target) return;
                event.preventDefault();
                const reduce = window.matchMedia(
                  "(prefers-reduced-motion: reduce)",
                ).matches;
                target.scrollIntoView({
                  behavior: reduce ? "auto" : "smooth",
                  block: "start",
                });
                target.tabIndex = -1;
                target.focus({ preventScroll: true });
                window.history.replaceState(null, "", "#" + item.id);
                setActive(item.id);
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
