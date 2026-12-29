"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DetailSkeleton } from "./skeleton";

function internalNavigation(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  // Carousel drags cancel clicks before navigation, after document capture.
  if (target.closest("[data-swap-root]")) return false;
  const link = target.closest("a");
  if (!link || link.target === "_blank" || link.hasAttribute("download"))
    return false;
  const href = link.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:")) return false;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  return (
    url.pathname !== window.location.pathname ||
    url.search !== window.location.search
  );
}

export function RouteLoading() {
  const pathname = usePathname();
  const search = useSearchParams();
  const route = `${pathname}?${search.toString()}`;
  // A completed transition discards its pending state, including on Back.
  return <NavigationProgress key={route} />;
}

function NavigationProgress() {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setPending(false), 10000);
    return () => window.clearTimeout(timer);
  }, [pending]);

  useEffect(() => {
    const start = () => setPending(true);
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      if (internalNavigation(event.target)) start();
    };
    const onSubmit = (event: Event) => {
      if (event.defaultPrevented) return;
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if ((form.method || "get").toLowerCase() !== "get") return;
      start();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit);
    };
  }, []);

  if (!pending) return null;
  return (
    <div className="route-loading">
      <DetailSkeleton label="Loading page" />
    </div>
  );
}
