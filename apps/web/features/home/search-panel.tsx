"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { Palmtree, Plane } from "lucide-react";

export type Tab = "flights" | "holidays";
const tabs = [
  ["flights", "Flights", Plane],
  ["holidays", "Holidays", Palmtree],
] as const;

export function SearchPanel({
  tab,
  select,
  flights,
  holidays,
}: {
  tab: Tab;
  select: (tab: Tab) => void;
  flights: ReactNode;
  holidays: ReactNode;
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
              <Icon size={20} strokeWidth={1.8} />
              {name}
            </button>
          ))}
        </div>
        <p>Planning preview · nothing is booked</p>
      </div>
      <div
        id="panel-flights"
        role="tabpanel"
        aria-labelledby="tab-flights"
        hidden={tab !== "flights"}
      >
        {flights}
      </div>
      <div
        id="panel-holidays"
        role="tabpanel"
        aria-labelledby="tab-holidays"
        hidden={tab !== "holidays"}
      >
        {holidays}
      </div>
    </div>
  );
}
