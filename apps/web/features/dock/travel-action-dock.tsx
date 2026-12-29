"use client";

import {
  ArrowRight,
  CalendarClock,
  Compass,
  LifeBuoy,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { CallPanel } from "./call-panel";
import { CallbackForm } from "./callback-form";
import {
  dockActionReady,
  dockContacts,
  hiddenDockReason,
  visibleDockActions,
  type DockActionId,
} from "./config";
import {
  openExternal,
  publicPageContext,
  telHref,
  whatsappHref,
} from "./contacts";
import { DockDialog } from "./dock-dialog";
import { actionDockMotion } from "./motion";
import mark from "../home/logo-mark.webp";
import { PlanArrows, usePlanPress } from "../plan/plan-action";
import { TripDialog } from "../plan/trip-dialog";
import { PlanPanel } from "./plan-panel";
import { SearchOverlay } from "./search-overlay";
import type { SearchHit } from "./search-model";
import { SupportPanel } from "./support-panel";

const shortLabels = {
  search: "Search",
  call: "Call",
  whatsapp: "WhatsApp",
  callback: "Callback",
  plan: "Plan a trip",
  support: "Support",
} as const;

const icons = {
  search: Search,
  call: Phone,
  whatsapp: MessageCircle,
  callback: CalendarClock,
  plan: Compass,
  support: LifeBuoy,
} as const;

type Catalog = {
  enquiries: boolean;
  featured: SearchHit[];
  categories: { slug: string; name: string; href: string }[];
  places: { value: string; label: string }[];
  experiences?: { slug: string; name: string; href: string }[];
};

function compactDock() {
  return window.matchMedia("(max-width: 991px)").matches;
}

function subscribeDockSize(update: () => void) {
  const media = window.matchMedia("(max-width: 991px)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function staffPath(path: string) {
  return path.startsWith("/staff") || path.startsWith("/admin");
}

function typingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest("input, textarea, select, [contenteditable='true']"),
  );
}

function subscribeViewport(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  window.addEventListener("load", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, {
    attributes: true,
    childList: true,
    subtree: true,
    attributeFilter: ["aria-expanded", "open", "data-state", "hidden"],
  });
  const resize = new ResizeObserver(onChange);
  resize.observe(document.documentElement);
  const frame = window.requestAnimationFrame(onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
    window.removeEventListener("load", onChange);
    observer.disconnect();
    resize.disconnect();
    window.cancelAnimationFrame(frame);
  };
}

function overlapsDockZone(element: Element | null) {
  if (!(element instanceof HTMLElement)) return false;
  const box = element.getBoundingClientRect();
  const zoneTop = window.innerHeight - 84;
  return box.bottom > zoneTop + 1 && box.top < window.innerHeight;
}

function anyOverlapsDockZone(selector: string) {
  return [...document.querySelectorAll(selector)].some(overlapsDockZone);
}

function searchFormBlocksDock() {
  if (document.querySelector('[role="combobox"][aria-expanded="true"]'))
    return true;
  return (
    overlapsDockZone(document.querySelector("#home .search-panel")) ||
    overlapsDockZone(document.querySelector("#home .promo-marquees")) ||
    overlapsDockZone(document.querySelector(".discovery-body .search-panel")) ||
    overlapsDockZone(
      document.querySelector(".filter-panel, .directory-search"),
    ) ||
    overlapsDockZone(document.querySelector(".catalog-notice")) ||
    (window.innerWidth < 1024 &&
      overlapsDockZone(document.querySelector(".enquiry-panel"))) ||
    overlapsDockZone(document.querySelector(".site-footer")) ||
    anyOverlapsDockZone(
      ".country-choice, .quote-journey, .world, .interest-nav, .office-panel, .office-country, .enquiry-aside a, .detail-sections, .itinerary-timeline, .quote-invite .quote-actions",
    ) ||
    anyOverlapsDockZone(
      ".tour-actions, .tour-price, .tour-card-tools, .place-text, .tour-gallery-nav, .tour-gallery-dots",
    ) ||
    anyOverlapsDockZone(".experience-card") ||
    anyOverlapsDockZone(".footer-cta-action") ||
    anyOverlapsDockZone(".deck-controls > .icon-control") ||
    anyOverlapsDockZone(".detail-mobile-inline") ||
    anyOverlapsDockZone(".detail-mobile-cta.is-visible") ||
    anyOverlapsDockZone(".package-preview-cta")
  );
}

export function TravelActionDock({
  catalog,
  planStyles,
}: {
  catalog: Catalog;
  planStyles: ReactNode;
}) {
  const pathname = usePathname();
  const planPress = usePlanPress();
  const compact = useSyncExternalStore(
    subscribeDockSize,
    compactDock,
    () => false,
  );
  const actions = visibleDockActions(catalog.enquiries, compact);
  const rootRef = useRef<HTMLDivElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [focusItem, setFocusItem] = useState<number | null>(null);
  const resumeFromHover = useRef(false);
  const pointerOpener = useRef(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [opened, setOpened] = useState<{
    path: string;
    id: DockActionId;
  } | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [scrolling, setScrolling] = useState(false);
  const panel = opened?.path === pathname ? opened.id : null;
  const setPanel = useCallback(
    (id: DockActionId | null) => {
      setOpened(id ? { path: pathname, id } : null);
    },
    [pathname],
  );
  const ready = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const hidden = staffPath(pathname);
  const blocked = useSyncExternalStore(
    subscribeViewport,
    searchFormBlocksDock,
    () => false,
  );
  const concealed = blocked || overlayOpen || scrolling || Boolean(panel);
  const away = hidden || concealed;
  const expanded = compact ? -1 : (hover ?? focusItem ?? index);

  // Each label keeps its natural width even while clipped. Fonts and zoom
  // can change these measurements without changing the viewport.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || compact) return;
    const measure = (label: HTMLElement) => {
      label.parentElement?.style.setProperty(
        "--label-width",
        label.offsetWidth + "px",
      );
    };
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) measure(entry.target as HTMLElement);
    });
    root
      .querySelectorAll<HTMLElement>(".travel-dock-label")
      .forEach((label) => {
        measure(label);
        observer.observe(label);
      });
    return () => observer.disconnect();
  }, [ready, compact, hidden]);

  useEffect(() => {
    const sync = () => {
      setOverlayOpen(
        Boolean(
          document.querySelector("dialog[open]") ||
          document.querySelector(
            "[role='dialog']:not([data-state='closed']):not([hidden])",
          ) ||
          document.querySelector(
            "[role='alertdialog']:not([data-state='closed']):not([hidden])",
          ) ||
          document.querySelector(".page-menu[open]"),
        ),
      );
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(motion.matches);
    const start = window.setTimeout(() => {
      sync();
      syncMotion();
    }, 0);
    motion.addEventListener("change", syncMotion);
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ["open", "data-state", "hidden"],
    });
    const onVisible = () =>
      setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(start);
      motion.removeEventListener("change", syncMotion);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pathname]);

  useEffect(() => {
    let idle = 0;
    let lastY = window.scrollY;
    const onScroll = () => {
      const nextY = Math.max(0, window.scrollY);
      if (nextY === lastY) return;
      const down = nextY > lastY;
      lastY = nextY;
      window.clearTimeout(idle);
      setHover(null);
      setFocusItem(null);
      if (compactDock() && !down) {
        setScrolling(false);
        return;
      }
      setScrolling(true);
      idle = window.setTimeout(
        () => setScrolling(false),
        compactDock()
          ? actionDockMotion.mobileRestoreMs
          : actionDockMotion.restoreMs,
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    if (
      compact ||
      reduceMotion ||
      away ||
      hover !== null ||
      focusItem !== null ||
      !tabVisible
    )
      return;
    const timer = window.setTimeout(
      () => {
        resumeFromHover.current = false;
        setIndex((value) => (value + 1) % actions.length);
      },
      resumeFromHover.current
        ? actionDockMotion.resumeMs
        : actionDockMotion.rotateMs,
    );
    return () => window.clearTimeout(timer);
  }, [
    actions.length,
    away,
    compact,
    focusItem,
    hover,
    index,
    reduceMotion,
    tabVisible,
  ]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k")
        return;
      if (
        hidden ||
        (overlayOpen && !panel) ||
        (typingTarget(event.target) && panel !== "search")
      )
        return;
      event.preventDefault();
      if (!panel) {
        pointerOpener.current = false;
        restore.current = document.activeElement as HTMLElement | null;
      }
      setPanel("search");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, setPanel, hidden, overlayOpen]);

  if (!ready || hidden) return null;

  function preview(item: number, clientX: number) {
    const root = rootRef.current;
    if (compact || hover === item || !root) return;
    // In a centred pill a shorter label pulls both edges inward. Keep the
    // pointer inside the chosen action even when coming from the longest one.
    const box = root.getBoundingClientRect();
    const step = root.querySelector("button")!.offsetHeight;
    const centre =
      box.left + box.width / 2 + (item - (actions.length - 1) / 2) * step;
    const room = Math.max(0, 2 * Math.abs(clientX - centre) - step + 8);
    root.style.setProperty("--pointer-room", Math.ceil(room) + "px");
    resumeFromHover.current = true;
    setHover(item);
    setIndex(item);
  }

  function open(id: DockActionId, source: HTMLElement) {
    restore.current = source;
    setHover(null);
    setFocusItem(null);
    const blockedReason = hiddenDockReason(id, catalog.enquiries);
    if (blockedReason) {
      setPanel(id);
      return;
    }
    if (id === "call") {
      const only = dockContacts.phones[0];
      if (dockContacts.phones.length === 1 && only) {
        openExternal(telHref(only.tel));
        return;
      }
      if (dockContacts.phones.length > 1) setPanel("call");
      return;
    }
    if (id === "whatsapp") {
      if (!dockContacts.whatsapp) return;
      openExternal(
        whatsappHref(dockContacts.whatsapp.tel, publicPageContext()),
      );
      return;
    }
    setPanel(id);
  }

  function close() {
    setPanel(null);
  }

  function restoreFocus() {
    requestAnimationFrame(() => {
      restore.current?.focus({ preventScroll: true });
      pointerOpener.current = false;
    });
  }

  function onDockKey(event: KeyboardEvent<HTMLDivElement>) {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      setHover(null);
      const buttons = Array.from(
        event.currentTarget.querySelectorAll("button"),
      );
      const current = buttons.indexOf(event.target as HTMLButtonElement);
      const target =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? actions.length - 1
            : (current +
                (event.key === "ArrowRight" ? 1 : -1) +
                actions.length) %
              actions.length;
      buttons[target]?.focus();
    }
    if (event.key === "Escape" && panel) {
      event.preventDefault();
      close();
    }
  }

  const unavailable = panel ? hiddenDockReason(panel, catalog.enquiries) : null;
  const title =
    panel === "search"
      ? "Search trips"
      : panel === "callback"
        ? "Request callback"
        : panel === "call"
          ? "Call us"
          : panel === "whatsapp"
            ? "WhatsApp Chat"
            : "Travel support";
  const description = unavailable
    ? unavailable
    : panel === "search"
      ? "Find published destinations, cities, attractions and holiday packages."
      : panel === "callback"
        ? "Leave a phone number and an optional time. This does not confirm a call."
        : panel === "call"
          ? "Choose a published Americco telephone number. A call does not confirm a booking."
          : panel === "whatsapp"
            ? "Open WhatsApp with the current page. This does not confirm a booking."
            : "Published help, contact paths and a callback request. No live agent is waiting.";

  return (
    <>
      <aside
        className={
          blocked || overlayOpen || panel
            ? "travel-action-landmark is-blocked"
            : scrolling
              ? "travel-action-landmark is-away"
              : "travel-action-landmark"
        }
        aria-label="Travel actions"
        aria-hidden={concealed || undefined}
        inert={concealed || undefined}
      >
        <div
          ref={rootRef}
          className="travel-action-dock"
          role="toolbar"
          aria-label="Travel actions"
          onKeyDown={onDockKey}
          onPointerLeave={() => setHover(null)}
          onBlurCapture={() => setFocusItem(null)}
        >
          {actions.map((action, item) => {
            const Icon = icons[action.id];
            const show = item === expanded;
            const actionReady = dockActionReady(action.id, catalog.enquiries);

            return (
              <button
                key={action.id}
                type="button"
                {...(action.id === "plan" ? planPress : {})}
                data-dock={action.id}
                data-pointed={hover === item || undefined}
                data-accent={action.accent}
                className={show ? "is-expanded" : undefined}
                aria-label={action.label}
                data-unavailable={actionReady ? undefined : "true"}
                aria-pressed={panel === action.id}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse")
                    preview(item, event.clientX);
                }}
                onFocus={(event) => {
                  if (
                    !pointerOpener.current &&
                    event.currentTarget.matches(":focus-visible")
                  ) {
                    setHover(null);
                    setFocusItem(item);
                  }
                }}
                onClick={(event) => {
                  pointerOpener.current = event.detail > 0;
                  open(action.id, event.currentTarget);
                }}
              >
                <span className="travel-dock-icon" aria-hidden="true">
                  {compact && action.id === "support" ? (
                    <picture>
                      <img src={mark.src} alt="" width={44} height={44} />
                    </picture>
                  ) : (
                    <>
                      <Icon size={22} strokeWidth={2} />
                      {compact && action.id === "plan" && (
                        <ArrowRight className="plan-touch-arrow" />
                      )}
                    </>
                  )}
                </span>
                <span className="travel-dock-label" aria-hidden="true">
                  {action.label}
                  {action.id === "plan" && <PlanArrows />}
                </span>
                <span className="travel-dock-short" aria-hidden="true">
                  {shortLabels[action.id]}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
      <TripDialog
        open={panel === "plan"}
        onDismiss={close}
        onRestore={restoreFocus}
        styles={planStyles}
        enquiry={
          <PlanPanel
            enquiries={catalog.enquiries}
            places={catalog.places}
            onNavigate={close}
          />
        }
      />
      {panel && panel !== "plan" ? (
        <DockDialog
          title={title}
          description={description}
          wide={panel === "search"}
          onDismiss={close}
          onRestore={restoreFocus}
        >
          {unavailable ? (
            <div className="dock-support-actions">
              {catalog.enquiries && (
                <button
                  type="button"
                  className="quote-primary"
                  onClick={() => setPanel("callback")}
                >
                  Request callback
                </button>
              )}
              <Link
                className="text-action"
                href="/contact"
                prefetch={false}
                onClick={close}
              >
                Contact
              </Link>
              <Link
                className="text-action"
                href="/help"
                prefetch={false}
                onClick={close}
              >
                Help
              </Link>
            </div>
          ) : panel === "search" ? (
            <SearchOverlay catalog={catalog} onNavigate={close} />
          ) : null}
          {!unavailable && panel === "callback" ? <CallbackForm /> : null}
          {!unavailable && panel === "call" ? <CallPanel /> : null}
          {!unavailable && panel === "support" ? (
            <SupportPanel
              enquiries={catalog.enquiries}
              onCall={
                compact
                  ? () => {
                      if (restore.current) open("call", restore.current);
                    }
                  : undefined
              }
              onCallback={() => setPanel("callback")}
              onPlan={() => setPanel("plan")}
              onNavigate={close}
            />
          ) : null}
        </DockDialog>
      ) : null}
    </>
  );
}
