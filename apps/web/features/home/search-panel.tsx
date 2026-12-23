"use client";

import type { KeyboardEvent, ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Bus,
  CalendarDays,
  Palmtree,
  Plane,
} from "lucide-react";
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
      <div className="panel-head">
        <p>
          <CalendarDays size={16} />
          Planning preview · nothing is booked
        </p>
        {tab === "flights" && (
          <Link
            href="/flights"
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            Try flight search <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {tabs.map(([id]) => (
        <div
          key={id}
          id={`panel-${id}`}
          role="tabpanel"
          aria-labelledby={`tab-${id}`}
          hidden={tab !== id}
        >
          {panels[id]}
        </div>
      ))}
    </div>
  );
}
