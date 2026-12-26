"use client";

import {
  CalendarClock,
  Compass,
  LifeBuoy,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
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
import {
  actionDockMotion,
  actionDockTargets,
  settled,
  springStep,
} from "./motion";
import { PlanPanel } from "./plan-panel";
import { SearchOverlay } from "./search-overlay";
import type { SearchHit } from "./search-model";
import { SupportPanel } from "./support-panel";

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

type Body = {
  scale: number;
  lift: number;
  scaleV: number;
  liftV: number;
};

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
    overlapsDockZone(document.querySelector(".filter-panel")) ||
    overlapsDockZone(document.querySelector(".catalog-notice")) ||
    overlapsDockZone(document.querySelector(".customize-form")) ||
    overlapsDockZone(document.querySelector(".site-footer")) ||
    anyOverlapsDockZone(".tour-actions") ||
    anyOverlapsDockZone(".experience-card") ||
    anyOverlapsDockZone(".footer-cta") ||
    anyOverlapsDockZone(".detail-mobile-inline") ||
    anyOverlapsDockZone(".detail-mobile-cta.is-visible") ||
    anyOverlapsDockZone(".package-preview-cta")
  );
}

export function TravelActionDock({ catalog }: { catalog: Catalog }) {
  const pathname = usePathname();
  const actions = useMemo(
    () => visibleDockActions(catalog.enquiries),
    [catalog.enquiries],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [hover, setHover] = useState<number | null>(null);
  const [focusItem, setFocusItem] = useState<number | null>(null);
  const [focusInside, setFocusInside] = useState(false);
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
  const concealed = blocked || overlayOpen || scrolling;
  const away = hidden || concealed;
  const expanded =
    hover ?? focusItem ?? (actions.length ? index % actions.length : 0);
  const current = actions[expanded] ?? actions[0];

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
    const start = window.setTimeout(sync, 0);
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
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pathname]);

  useEffect(() => {
    let idle = 0;
    let lastY = window.scrollY;
    const onScroll = () => {
      const nextY = window.scrollY;
      if (nextY === lastY) return;
      lastY = nextY;
      setScrolling(true);
      window.clearTimeout(idle);
      idle = window.setTimeout(
        () => setScrolling(false),
        actionDockMotion.restoreMs,
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, [pathname]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (
      motion.matches ||
      panel ||
      away ||
      hover !== null ||
      focusInside ||
      !tabVisible
    )
      return;
    if (actions.length < 2) return;
    let swap = 0;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setPhase("out");
      swap = window.setTimeout(() => {
        setIndex((value) => (value + 1) % actions.length);
        setPhase("in");
      }, 180);
    }, actionDockMotion.rotateMs);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(swap);
    };
  }, [actions.length, away, focusInside, hover, panel, tabVisible]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k")
        return;
      if (typingTarget(event.target) && panel !== "search") return;
      event.preventDefault();
      restore.current = document.activeElement as HTMLElement | null;
      setPanel("search");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, setPanel]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || away) return;
    const sheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    const bodies: Body[] = actions.map(() => ({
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
            (body, item) =>
              `.travel-action-dock [data-dock-index="${item}"]{transform:translateY(${(-body.lift).toFixed(2)}px) scale(${body.scale.toFixed(3)});}`,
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
      const wells = [
        ...root.querySelectorAll<HTMLElement>("[data-dock-index]"),
      ];
      let moving = false;
      bodies.forEach((body, item) => {
        const well = wells[item];
        const box = well?.getBoundingClientRect();
        const centre = box ? box.left + box.width / 2 : 0;
        const target = canMagnify()
          ? actionDockTargets(mouseX - centre, pressed === item)
          : {
              scale: pressed === item && !motion.matches ? 0.96 : 1,
              lift: 0,
            };
        const [scale, scaleV] = springStep(
          body.scale,
          body.scaleV,
          target.scale,
          dt,
          actionDockMotion.stiffness,
          actionDockMotion.damping,
        );
        const [lift, liftV] = springStep(
          body.lift,
          body.liftV,
          target.lift,
          dt,
          actionDockMotion.stiffness,
          actionDockMotion.damping,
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
      setHover(null);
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
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (item) => item !== sheet,
      );
    };
  }, [actions, away, ready]);

  if (!ready || hidden || !current) return null;

  function open(id: DockActionId, source: HTMLElement) {
    restore.current = source;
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
    restore.current?.focus();
  }

  function onDockKey(event: KeyboardEvent<HTMLDivElement>) {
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
        : panel === "plan"
          ? "Plan a trip"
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
        : panel === "plan"
          ? "Share trip preferences through the guided enquiry. Suggestions are not confirmed prices or availability."
          : panel === "call"
            ? "Choose a published Americco telephone number. A call does not confirm a booking."
            : panel === "whatsapp"
              ? "Open WhatsApp with the current page. This does not confirm a booking."
              : "Published help, contact paths and a callback request. No live agent is waiting.";

  return (
    <>
      <aside
        className={
          blocked || overlayOpen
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
          onFocusCapture={() => setFocusInside(true)}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            ) {
              setFocusInside(false);
              setFocusItem(null);
            }
          }}
        >
          {actions.map((action, item) => {
            const Icon = icons[action.id];
            const show = item === expanded;
            const actionReady = dockActionReady(action.id, catalog.enquiries);
            const reason = hiddenDockReason(action.id, catalog.enquiries);
            return (
              <button
                key={action.id}
                type="button"
                data-dock={action.id}
                data-accent={action.accent}
                className={show ? "is-expanded" : undefined}
                aria-label={action.label}
                data-unavailable={actionReady ? undefined : "true"}
                aria-pressed={panel === action.id}
                title={reason ? `${action.label}. ${reason}` : action.label}
                onMouseEnter={() => setHover(item)}
                onFocus={() => setFocusItem(item)}
                onClick={(event) => open(action.id, event.currentTarget)}
              >
                <span className="travel-dock-icon" data-dock-index={item}>
                  <Icon size={22} strokeWidth={2} aria-hidden="true" />
                </span>
                <span
                  className={
                    show
                      ? phase === "out" && hover === null && focusItem === null
                        ? "travel-dock-label is-out"
                        : "travel-dock-label is-in"
                      : "travel-dock-label is-collapsed"
                  }
                  aria-hidden="true"
                >
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
      {panel ? (
        <DockDialog
          title={title}
          description={description}
          wide={panel === "search" || panel === "plan"}
          onDismiss={close}
          onRestore={restoreFocus}
        >
          {unavailable ? null : panel === "search" ? (
            <SearchOverlay catalog={catalog} onNavigate={close} />
          ) : null}
          {!unavailable && panel === "callback" ? <CallbackForm /> : null}
          {!unavailable && panel === "call" ? <CallPanel /> : null}
          {!unavailable && panel === "plan" ? (
            <PlanPanel
              enquiries={catalog.enquiries}
              places={catalog.places}
              onNavigate={close}
            />
          ) : null}
          {!unavailable && panel === "support" ? (
            <SupportPanel
              enquiries={catalog.enquiries}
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
