"use client";

import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { prefersReducedMotion } from "./tokens";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function useEntered(enabled: boolean) {
  const node = useRef<HTMLElement>(null);
  useEffect(() => {
    const target = node.current;
    if (!target) return;
    if (!enabled || prefersReducedMotion()) {
      target.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          target.classList.add("is-in");
          observer.disconnect();
        }
      },
      { threshold: 0.16 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [enabled]);
  return node;
}

export function FadeIn({
  children,
  className,
  viewport = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { viewport?: boolean }) {
  const node = useEntered(viewport);
  return (
    <div
      {...props}
      ref={node as never}
      className={cx("motion-fade-in", !viewport && "is-in", className)}
    >
      {children}
    </div>
  );
}

export function FadeUp({
  children,
  className,
  viewport = true,
  ...props
}: HTMLAttributes<HTMLDivElement> & { viewport?: boolean }) {
  const node = useEntered(viewport);
  return (
    <div
      {...props}
      ref={node as never}
      className={cx("motion-fade-up", className)}
    >
      {children}
    </div>
  );
}

export function StaggerContainer({
  children,
  className,
  as: Tag = "div",
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "div" | "ul" | "ol" }) {
  const node = useEntered(true);
  return (
    <Tag
      {...props}
      ref={node as never}
      className={cx("motion-stagger", className)}
    >
      {children}
    </Tag>
  );
}

export function AnimatedButton({
  children,
  className,
  flip = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { flip?: boolean }) {
  return (
    <button
      {...props}
      className={cx("motion-button", flip && "motion-flip", className)}
    >
      {children}
    </button>
  );
}

export function AnimatedIcon({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...props} className={cx("motion-icon", className)}>
      {children}
    </span>
  );
}

export function AnimatedCounter({
  value,
  className,
}: {
  value: number | string;
  className?: string;
}) {
  return (
    <output key={String(value)} className={cx("motion-counter", className)}>
      {value}
    </output>
  );
}

export function AnimatedAccordion({
  open,
  children,
  className,
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx("motion-accordion", open && "is-open", className)}
      data-open={open ? "true" : "false"}
    >
      {children}
    </div>
  );
}

export function AnimatedTabs({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={cx("motion-tabs", className)}>
      {children}
    </div>
  );
}

export function ImageReveal({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={cx("motion-image", className)}>
      {children}
    </div>
  );
}

export function ModalTransition({
  leaving,
  children,
  className,
}: {
  leaving?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx("motion-modal", className)}
      data-state={leaving ? "closed" : "open"}
    >
      {children}
    </div>
  );
}

export function BottomSheetTransition({
  leaving,
  children,
  className,
}: {
  leaving?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx("motion-sheet", className)}
      data-state={leaving ? "closed" : "open"}
    >
      {children}
    </div>
  );
}

export { useExit } from "./exit";
export { motionMs, prefersReducedMotion } from "./tokens";
