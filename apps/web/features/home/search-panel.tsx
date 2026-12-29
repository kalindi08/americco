"use client";

import {
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { BedDouble, Bus, Palmtree, Plane } from "lucide-react";
import "./ticket.css";
import { ServiceDock } from "./service-dock";

export const tabs = [
  ["flights", "Flights", Plane],
  ["hotels", "Hotels", BedDouble],
  ["holidays", "Holidays", Palmtree],
  ["buses", "Bus", Bus],
] as const;
export type Tab = (typeof tabs)[number][0];

const dockItems = tabs.map(([id, name, Icon]) => ({
  id,
  label: name,
  icon: <Icon size={18} />,
}));

export function SearchPanel({
  tab,
  select,
  panels,
}: {
  tab: Tab;
  select: (tab: Tab) => void;
  panels: Record<Tab, ReactNode>;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const height = useRef(0);
  const animation = useRef<Animation | undefined>(undefined);
  useLayoutEffect(() => {
    const root = stage.current!;
    const panel = document.getElementById("panel-" + tab)!;
    const measure = () => {
      const next = panel.offsetHeight;
      if (!next || next === height.current) return;
      const from =
        animation.current?.playState === "running"
          ? root.getBoundingClientRect().height
          : height.current;
      animation.current?.cancel();
      height.current = next;
      if (from && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        animation.current = root.animate(
          [{ height: from + "px" }, { height: next + "px" }],
          { duration: 350, easing: "cubic-bezier(.22,.68,.32,1)" },
        );
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(panel);
    return () => resize.disconnect();
  }, [tab]);
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex(([id]) => id === tab);
    const next = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const [id] = tabs[(next + tabs.length) % tabs.length]!;
    select(id);
    document.getElementById(`tab-${id}`)?.focus();
  }
  return (
    <div className="search-panel">
      <ServiceDock
        items={dockItems}
        selected={tab}
        select={(id) => select(id as Tab)}
        onKeyDown={keys}
      />
      <div className="service-forms" ref={stage}>
        {tabs.map(([id]) => (
          <div
            key={id}
            id={`panel-${id}`}
            role="tabpanel"
            aria-labelledby={`tab-${id}`}
            inert={tab !== id}
            aria-hidden={tab !== id}
          >
            {panels[id]}
          </div>
        ))}
      </div>
    </div>
  );
}
