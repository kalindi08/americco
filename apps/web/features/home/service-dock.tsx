"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { dockTargets, settled, springStep } from "./dock";

type Item = {
  id: string;
  label: string;
  icon: ReactNode;
};

type Body = {
  scale: number;
  lift: number;
  scaleV: number;
  liftV: number;
};

export function ServiceDock({
  items,
  selected,
  select,
  onKeyDown,
}: {
  items: readonly Item[];
  selected: string;
  select: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<CSSStyleSheet | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const sheet = new CSSStyleSheet();
    sheetRef.current = sheet;
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

    const bodies: Body[] = items.map(() => ({
      scale: 1,
      lift: 0,
      scaleV: 0,
      liftV: 0,
    }));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    let mouseX = Number.POSITIVE_INFINITY;
    let pressed = -1;
    let frame = 0;
    let last = 0;
    let hovering = false;

    const canMagnify = () =>
      !motion.matches && !coarse.matches && hovering && Number.isFinite(mouseX);

    const paint = () => {
      sheet.replaceSync(
        bodies
          .map(
            (body, index) =>
              `.service-dock [data-dock-index="${index}"]{transform:translateY(${(-body.lift).toFixed(2)}px) scale(${body.scale.toFixed(3)});}`,
          )
          .join(""),
      );
    };

    const tick = (time: number) => {
      frame = 0;
      const dt = Math.min(
        0.032,
        Math.max(0.008, (time - last) / 1000 || 0.016),
      );
      last = time;
      const buttons = [
        ...root.querySelectorAll<HTMLElement>("[data-dock-index]"),
      ];
      let moving = false;
      const dockBox = root.getBoundingClientRect();
      bodies.forEach((body, index) => {
        const button = buttons[index];
        const centre = button
          ? dockBox.left + button.offsetLeft + button.offsetWidth / 2
          : 0;
        const target = canMagnify()
          ? dockTargets(mouseX - centre, pressed === index)
          : {
              scale: pressed === index && !motion.matches ? 0.96 : 1,
              lift: 0,
            };
        const [scale, scaleV] = springStep(
          body.scale,
          body.scaleV,
          target.scale,
          dt,
        );
        const [lift, liftV] = springStep(
          body.lift,
          body.liftV,
          target.lift,
          dt,
        );
        body.scale = scale;
        body.scaleV = scaleV;
        body.lift = lift;
        body.liftV = liftV;
        if (
          !settled(scale, scaleV, target.scale) ||
          !settled(lift, liftV, target.lift)
        )
          moving = true;
      });
      paint();
      if (moving) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch" || coarse.matches || motion.matches)
        return;
      hovering = true;
      mouseX = event.clientX;
      wake();
    };
    const onLeave = () => {
      hovering = false;
      mouseX = Number.POSITIVE_INFINITY;
      pressed = -1;
      wake();
    };
    const onDown = (event: globalThis.PointerEvent) => {
      const target = (event.target as Element | null)?.closest?.(
        "[data-dock-index]",
      );
      if (!target || !root.contains(target)) return;
      pressed = Number(target.getAttribute("data-dock-index"));
      if (event.pointerType !== "touch") mouseX = event.clientX;
      hovering = event.pointerType !== "touch";
      wake();
    };
    const onUp = () => {
      if (pressed < 0) return;
      pressed = -1;
      wake();
    };

    paint();
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const sync = () => {
      hovering = false;
      mouseX = Number.POSITIVE_INFINITY;
      pressed = -1;
      wake();
    };
    motion.addEventListener("change", sync);
    coarse.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      motion.removeEventListener("change", sync);
      coarse.removeEventListener("change", sync);
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (item) => item !== sheet,
      );
      if (sheetRef.current === sheet) sheetRef.current = null;
    };
  }, [items]);

  return (
    <div
      ref={rootRef}
      className="service-dock"
      role="tablist"
      aria-label="What are you planning?"
      onKeyDown={onKeyDown}
    >
      {items.map((item, index) => (
        <button
          key={item.id}
          id={`tab-${item.id}`}
          type="button"
          role="tab"
          data-dock-index={index}
          aria-selected={selected === item.id}
          aria-controls={`panel-${item.id}`}
          tabIndex={selected === item.id ? 0 : -1}
          onClick={() => select(item.id)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
