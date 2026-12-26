"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function CollectionReveal({
  children,
  className = "",
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  const node = useRef<HTMLElement>(null);

  useEffect(() => {
    const target = node.current;
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      target.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        target.classList.add("is-in");
        observer.disconnect();
      },
      { threshold: 0.16 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={node} className={className} aria-labelledby={labelledBy}>
      {children}
    </section>
  );
}
