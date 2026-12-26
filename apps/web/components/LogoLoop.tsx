"use client";

import {
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "./LogoLoop.css";

// Vendored from @react-bits/LogoLoop-TS-CSS. The stock engine writes inline
// transforms and CSS variables, which the nonce-only style policy rejects.
// Motion now paints through an adopted stylesheet, matching CardSwap.

export type LogoItem = {
  node: ReactNode;
  title?: string;
  ariaLabel?: string;
};

export interface LogoLoopProps {
  logos: LogoItem[];
  speed?: number;
  direction?: "left" | "right";
  hoverSpeed?: number;
  pauseOnHover?: boolean;
  paused?: boolean;
  fadeOut?: boolean;
  intro?: boolean;
  draggable?: boolean;
  renderItem?: (item: LogoItem, key: string) => ReactNode;
  ariaLabel?: string;
  className?: string;
  tabIndex?: number;
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export const LogoLoop = memo(function LogoLoop({
  logos,
  speed = 120,
  direction = "left",
  hoverSpeed = 0,
  pauseOnHover = true,
  paused = false,
  fadeOut = false,
  intro = false,
  draggable = false,
  renderItem,
  ariaLabel = "Partner logos",
  className,
  tabIndex,
}: LogoLoopProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<CSSStyleSheet | null>(null);
  const offsetRef = useRef(0);
  const [copies, setCopies] = useState(2);
  const [period, setPeriod] = useState(0);
  const primary = direction === "right" ? 1 : 0;
  const signature = logos.map((item) => item.title ?? "").join("|");

  const lists = useMemo(
    () =>
      Array.from({ length: copies }, (_, copy) => {
        const isPrimary = copy === primary;
        return (
          <ul
            className="logoloop__list"
            key={copy}
            role="list"
            aria-hidden={isPrimary ? undefined : true}
          >
            {logos.map((item, index) => {
              const key = `${copy}-${index}`;
              return (
                <li className="logoloop__item" key={key} role="listitem">
                  <div className="logoloop__content">
                    {renderItem ? renderItem(item, key) : item.node}
                  </div>
                </li>
              );
            })}
          </ul>
        );
      }),
    [copies, logos, primary, renderItem],
  );

  useIsomorphicLayoutEffect(() => {
    const sheet = new CSSStyleSheet();
    sheetRef.current = sheet;
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (item) => item !== sheet,
      );
      if (sheetRef.current === sheet) sheetRef.current = null;
    };
  }, [reactId]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const measure = () => {
      const first = track.children[0] as HTMLElement | undefined;
      const nextPeriod = first?.getBoundingClientRect().width ?? 0;
      setPeriod((current) =>
        Math.abs(current - nextPeriod) < 0.5 ? current : nextPeriod,
      );
      const width = root.clientWidth;
      const nextCopies =
        nextPeriod > 0 ? Math.max(2, Math.ceil(width / nextPeriod) + 1) : 2;
      setCopies((current) => (current === nextCopies ? current : nextCopies));
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    if (track.children[0]) resize.observe(track.children[0]);
    return () => resize.disconnect();
  }, [copies, signature]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || period <= 0) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let hovered = false;
    let focused = false;
    let visible = true;
    let frame = 0;
    let last = 0;
    let offset = offsetRef.current;

    const paint = () => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      if (motion.matches) {
        sheet.replaceSync(
          `[data-loop="${reactId}"] .logoloop__track{transform:none;}`,
        );
        return;
      }
      const x = direction === "right" ? offset - period : -offset;
      sheet.replaceSync(
        `[data-loop="${reactId}"] .logoloop__track{transform:translate3d(${x.toFixed(2)}px,0,0);}`,
      );
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const hold =
        paused ||
        focused ||
        (pauseOnHover && hovered) ||
        motion.matches ||
        !visible;
      const rate = hold ? (hovered && !paused ? hoverSpeed : 0) : speed;
      if (rate) {
        offset = (offset + rate * dt) % period;
        offsetRef.current = offset;
      }
      paint();
      if (!motion.matches && visible) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame || motion.matches) {
        paint();
        return;
      }
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    const onEnter = () => {
      hovered = true;
      wake();
    };
    const onLeave = () => {
      hovered = false;
      wake();
    };
    const onFocusIn = () => {
      focused = true;
      wake();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (root.contains(event.relatedTarget as Node | null)) return;
      focused = false;
      wake();
    };
    const onMotion = () => {
      if (motion.matches && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      paint();
      wake();
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    motion.addEventListener("change", onMotion);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1]?.isIntersecting ?? true;
        if (visible) wake();
      });
      observer.observe(root);
    }

    paint();
    wake();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      motion.removeEventListener("change", onMotion);
      observer?.disconnect();
    };
  }, [direction, hoverSpeed, pauseOnHover, paused, period, reactId, speed]);

  const rootClassName = [
    "logoloop",
    "logoloop--horizontal",
    fadeOut && "logoloop--fade",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={rootRef}
      className={rootClassName}
      data-loop={reactId}
      data-direction={direction}
      data-intro={intro ? "" : undefined}
      data-draggable={draggable ? "" : undefined}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
    >
      <div className="logoloop__track" ref={trackRef}>
        {lists}
      </div>
    </div>
  );
});

export default LogoLoop;
