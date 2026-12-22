"use client";

import type { KeyboardEvent, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, Bus, Palmtree, Plane } from "lucide-react";

export const tabs = [
  ["flights", "Flights", Plane],
  ["hotels", "Hotels", BedDouble],
  ["holidays", "Holidays", Palmtree],
  ["buses", "Bus", Bus],
] as const;
export type Tab = (typeof tabs)[number][0];

export function SearchPanel({
  tab,
  select,
  panels,
}: {
  tab: Tab;
  select: (tab: Tab) => void;
  panels: Record<Tab, ReactNode>;
}) {
  function keys(event: KeyboardEvent) {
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
      <div className="panel-head">
        <div
          role="tablist"
          aria-label="What are you planning?"
          onKeyDown={keys}
        >
          {tabs.map(([id, name, Icon]) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => select(id)}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-5">
          <p>Planning preview · nothing is booked</p>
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
