"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "./AccordionGallery.css";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface AccordionGalleryProps {
  index: number;
  onIndexChange?: (index: number) => void;
  labels?: string[];
  expandRatio?: number;
  duration?: number;
  parallax?: number;
  tilt?: number;
  grayscale?: boolean;
  className?: string;
  children: ReactNode;
}

export default function AccordionGallery({
  index,
  onIndexChange,
  labels = [],
  expandRatio = 0.72,
  duration = 0.6,
  parallax = 0.4,
  tilt = 6,
  grayscale = false,
  className = "",
  children,
}: AccordionGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<CSSStyleSheet | null>(null);
  const [ready, setReady] = useState(false);
  const panels = Children.toArray(children).filter(isValidElement);
  const count = panels.length;
  const active = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  const configRef = useRef({
    active,
    count,
    duration,
    expandRatio,
    grayscale,
    parallax,
    tilt,
  });
  useIsomorphicLayoutEffect(() => {
    configRef.current = {
      active,
      count,
      duration,
      expandRatio,
      grayscale,
      parallax,
      tilt,
    };
  });

  const flush = () => {
    const root = rootRef.current;
    const sheet = sheetRef.current;
    if (!root || !sheet || configRef.current.count < 1) return;

    const {
      active: current,
      count: total,
      duration: seconds,
      expandRatio: ratioProp,
      grayscale: gray,
      parallax: driftAmount,
      tilt: tiltAmount,
    } = configRef.current;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const still = reduce || narrow || coarse;
    const full = ratioProp >= 1;
    const ratio = full ? 1 : Math.min(Math.max(ratioProp, 0.2), 0.9);
    const grow = full ? 1 : total > 1 ? (ratio * (total - 1)) / (1 - ratio) : 1;
    const shut = full ? "0" : "1";
    const rect = root.getBoundingClientRect();
    const usable = Math.max(rect.width, 120);
    const media = full ? usable : Math.max(140, usable * ratio * 1.22);
    const shift = still ? 0 : driftAmount * media * 0.06;
    const rot = still ? 0 : tiltAmount;
    const dur = reduce ? 0 : seconds;
    const rules = [
      `[data-ag-root]{--ag-grow:${grow.toFixed(3)};--ag-media-size:${media.toFixed(1)}px;--ag-duration:${dur}s;}`,
    ];
    for (let i = 0; i < total; i++) {
      const open = i === current;
      const drift = Math.max(-1.5, Math.min(1.5, current - i));
      const rotate = open ? 0 : i < current ? rot : -rot;
      rules.push(
        `[data-ag-root] .ag-panel[data-ag-index="${i}"]{flex-grow:${open ? grow.toFixed(3) : shut};transform:rotateY(${rotate.toFixed(2)}deg);}`,
      );
      rules.push(
        `[data-ag-root] .ag-panel[data-ag-index="${i}"] .ag-panel__media{--ag-gray:${gray && !open ? "1" : "0"};--ag-dim:${open ? "0" : "0.28"};transform:translate(-50%,-50%) translateX(${open ? "0" : (drift * shift).toFixed(2)}px);}`,
      );
    }
    sheet.replaceSync(rules.join(""));
  };

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || count < 1) return;

    const sheet = new CSSStyleSheet();
    sheetRef.current = sheet;
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    flush();
    setReady(true);
    const resize = new ResizeObserver(flush);
    resize.observe(root);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const width = window.matchMedia("(max-width: 767px)");
    const pointer = window.matchMedia("(pointer: coarse)");
    motion.addEventListener("change", flush);
    width.addEventListener("change", flush);
    pointer.addEventListener("change", flush);
    return () => {
      resize.disconnect();
      motion.removeEventListener("change", flush);
      width.removeEventListener("change", flush);
      pointer.removeEventListener("change", flush);
      setReady(false);
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (item) => item !== sheet,
      );
      if (sheetRef.current === sheet) sheetRef.current = null;
    };
  }, [count]);

  useIsomorphicLayoutEffect(() => {
    flush();
  }, [active, count, duration, expandRatio, grayscale, parallax, tilt]);

  return (
    <div
      ref={rootRef}
      className={`accordion-gallery${ready ? " is-ready" : ""}${className ? ` ${className}` : ""}`}
      data-ag-root=""
      aria-hidden="true"
    >
      {panels.map((panel, i) => (
        <div
          key={labels[i] ?? i}
          className={`ag-panel${i === active ? " ag-panel--active" : ""}`}
          data-ag-index={i}
          onClick={() => onIndexChange?.(i)}
        >
          <span className="ag-panel__frame">
            <span className="ag-panel__media">{panel}</span>
            <span className="ag-panel__overlay" />
          </span>
        </div>
      ))}
    </div>
  );
}
