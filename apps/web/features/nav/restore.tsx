"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { entryKey } from "./history";

type Snapshot = {
  y: number;
  card?: { id: string; track?: string; top: number; link: number };
  tracks: Record<string, number>;
};

// Each history entry owns its own coordinates, even for repeated visits to
// the same URL. Search, sort and page live in the router's original URL.
const positions = new Map<string, Snapshot>();
const storageKey = "americco.viewports.v1";

// Only spill positions to session storage when the document is being lost.
// Normal App Router traversals and the back/forward cache stay in memory.
function persist(event: PageTransitionEvent) {
  if (event.persisted || !positions.size) return;
  try {
    sessionStorage.setItem(storageKey, JSON.stringify([...positions]));
  } catch {
    // Private browsing and quota limits must not prevent navigation.
  }
}

function recover() {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return;
    sessionStorage.removeItem(storageKey);
    for (const [key, value] of JSON.parse(raw)) {
      if (typeof key === "string" && Number.isFinite(value?.y) && value.tracks)
        positions.set(key, value);
    }
  } catch {
    // Fall back to native scroll restoration.
  }
}

function tracks() {
  return document.querySelectorAll<HTMLElement>(
    "[data-carousel], .tour-gallery-track",
  );
}

function trackId(node: HTMLElement) {
  if (node.dataset.carousel) return node.dataset.carousel;
  const card = node.closest<HTMLElement>("[data-restore-id]");
  return `gallery:${card?.closest<HTMLElement>("[data-carousel]")?.dataset.carousel ?? ""}:${card?.dataset.restoreId}`;
}

function capture(key: string, link?: HTMLAnchorElement) {
  const card = link?.closest<HTMLElement>("[data-restore-id]");
  const snapshot: Snapshot = { y: window.scrollY, tracks: {} };
  if (card?.dataset.restoreId && link) {
    snapshot.card = {
      id: card.dataset.restoreId,
      track: card.closest<HTMLElement>("[data-carousel]")?.dataset.carousel,
      top: card.getBoundingClientRect().top,
      link: Array.from(card.querySelectorAll("a")).indexOf(link),
    };
  }
  for (const node of tracks()) {
    if (node.scrollLeft) snapshot.tracks[trackId(node)] = node.scrollLeft;
  }
  positions.delete(key);
  positions.set(key, snapshot);
  if (positions.size > 50) positions.delete(positions.keys().next().value!);
}

function restore(snapshot: Snapshot) {
  const { card, tracks: offsets } = snapshot;
  const controller = new AbortController();
  let focused = false;
  let settled: number | undefined;
  function apply() {
    window.clearTimeout(settled);
    if (document.querySelector("main .skeleton-grid, main .skeleton-detail"))
      return;
    for (const node of tracks()) {
      const left = offsets[trackId(node)];
      if (left !== undefined && node.scrollLeft !== left)
        node.scrollTo({ left, behavior: "instant" });
    }
    const scope = card?.track
      ? document.querySelector(`[data-carousel="${CSS.escape(card.track)}"]`)
      : document;
    const target =
      card &&
      scope?.querySelector<HTMLElement>(
        `[data-restore-id="${CSS.escape(card.id)}"]`,
      );
    let top = snapshot.y;
    if (target && card) {
      // Prefer the original pixel offset. If content above the card reflows,
      // follow that card instead of scrolling to a different row.
      const anchored =
        window.scrollY + target.getBoundingClientRect().top - card.top;
      if (Math.abs(anchored - top) > 16) top = anchored;
      if (!focused) {
        const link = target.matches("a")
          ? target
          : target.querySelectorAll("a")[card.link];
        link?.focus({ preventScroll: true });
        focused = true;
      }
    }
    if (Math.abs(window.scrollY - top) > 1)
      window.scrollTo({ top, behavior: "instant" });
    if (
      (!card || target) &&
      Math.abs(window.scrollY - top) <= 1 &&
      !document.querySelector("main .skeleton, main [aria-busy=true]")
    ) {
      settled = window.setTimeout(stop, 1000);
    }
  }

  // Next can stream in the grid after the pathname commits. Observe layout
  // changes until it settles, and always yield to the user's first action.
  const resize = new ResizeObserver(apply);
  resize.observe(document.body);
  const changes = new MutationObserver(apply);
  changes.observe(document.body, { childList: true, subtree: true });
  const frame = requestAnimationFrame(apply);
  const timer = window.setTimeout(stop, 8000);
  function stop() {
    controller.abort();
    resize.disconnect();
    changes.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    window.clearTimeout(settled);
  }
  for (const type of [
    "wheel",
    "touchstart",
    "pointerdown",
    "keydown",
    "popstate",
  ]) {
    window.addEventListener(type, stop, {
      capture: true,
      passive: true,
      signal: controller.signal,
    });
  }
  document.addEventListener("load", apply, {
    capture: true,
    signal: controller.signal,
  });
  apply();
  return stop;
}

export function NavRestore() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const active = useRef<string | null>(null);
  const traversing = useRef(false);

  useLayoutEffect(() => {
    if (!active.current) recover();
    const key = entryKey(active.current !== null && !traversing.current);
    active.current = key;
    traversing.current = false;
    const snapshot = positions.get(key);
    const stop = snapshot ? restore(snapshot) : undefined;
    const save = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !link ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.origin !== location.origin ||
        link.getAttribute("href")?.startsWith("#")
      )
        return;
      capture(key, link);
    };
    const submit = () => capture(key);
    const pop = () => {
      // The old document is still in place here, including on browser Forward.
      if (
        location.pathname === pathname &&
        new URLSearchParams(location.search).toString() === search
      )
        return;
      capture(key);
      traversing.current = true;
    };
    document.addEventListener("click", save, true);
    document.addEventListener("submit", submit, true);
    window.addEventListener("popstate", pop, true);
    window.addEventListener("pagehide", persist);
    return () => {
      stop?.();
      document.removeEventListener("click", save, true);
      document.removeEventListener("submit", submit, true);
      window.removeEventListener("popstate", pop, true);
      window.removeEventListener("pagehide", persist);
    };
  }, [pathname, search]);
  return null;
}
