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
// Animate the track on the browser timeline without inline styles.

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
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const measure = () => {
      const first = track.children[primary] as HTMLElement | undefined;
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
    if (track.children[primary]) resize.observe(track.children[primary]);
    return () => resize.disconnect();
  }, [copies, signature, primary]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || period <= 0 || speed <= 0) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const duration = (period / speed) * 1000;
    const start = direction === "right" ? -period : 0;
    const end = direction === "right" ? 0 : -period;
    const loop = track.animate(
      [
        { transform: `translate3d(${start}px,0,0)` },
        { transform: `translate3d(${end}px,0,0)` },
      ],
      { duration, iterations: Infinity, easing: "linear" },
    );
    loop.currentTime = offsetRef.current * duration;
    let visible = true;
    let hovered =
      root.matches(":hover") && matchMedia("(hover: hover)").matches;
    const sync = () => {
      if (motion.matches) {
        loop.cancel();
        return;
      }
      const rate = hovered && pauseOnHover ? hoverSpeed / speed : 1;
      const moving =
        !motion.matches &&
        visible &&
        !document.hidden &&
        !root.matches(":focus-within") &&
        !!rate;
      if (moving) {
        loop.playbackRate = rate;
        loop.play();
        root.setAttribute("data-moving", "");
      } else {
        loop.pause();
        root.removeAttribute("data-moving");
      }
    };
    const enter = (event: PointerEvent) => {
      hovered = event.pointerType !== "touch";
      sync();
    };
    const leave = () => {
      hovered = false;
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });
    observer.observe(root);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", sync);
    root.addEventListener("focusout", sync);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      offsetRef.current = (Number(loop.currentTime) % duration) / duration;
      root.removeAttribute("data-moving");
      loop.cancel();
      observer.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", sync);
      root.removeEventListener("focusout", sync);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [direction, hoverSpeed, pauseOnHover, period, speed]);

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
