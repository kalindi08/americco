"use client";

import { ArrowRight, CalendarDays, Heart } from "lucide-react";
import { Photo } from "./photography";
import type { Idea } from "./ideas";

export type CardActions = {
  open: (idea: Idea, source: HTMLButtonElement) => void;
  saved: string[];
  toggle: (idea: Idea) => void;
};

export function Save({
  idea,
  saved,
  toggle,
}: {
  idea: Idea;
  saved: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      className="icon-control save-idea"
      aria-label={`Save ${idea.place}`}
      aria-pressed={saved}
      onClick={toggle}
    >
      <Heart size={18} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function Cards({
  list,
  prices,
  places,
  open,
  saved,
  toggle,
}: CardActions & {
  list: Idea[];
  prices?: Record<string, string>;
  places?: boolean;
}) {
  return (
    <ul className={places ? "destination-grid" : "holiday-grid"}>
      {list.map((idea) => (
        <li key={idea.place} className="trip-card">
          {places ? (
            <button
              type="button"
              className="card-action"
              aria-haspopup="dialog"
              onClick={(event) => open(idea, event.currentTarget)}
              aria-label={`Explore ${idea.place}`}
            >
              <span className="card-photo">
                <Photo name={idea.photo} />
              </span>
              <span className="place-title">
                {idea.place}
                <ArrowRight size={18} />
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="card-action"
              onClick={(event) => open(idea, event.currentTarget)}
            >
              <span className="card-photo">
                <Photo name={idea.cover} />
              </span>
              <span className="trip-text">
                <span className="flex items-center gap-2 text-sm font-medium text-accent">
                  <CalendarDays size={16} />
                  {idea.days} days
                  {idea.days > 1 ? ` · ${idea.days - 1} nights` : ""}{" "}
                  <span aria-hidden="true">·</span>
                  {idea.style}
                </span>
                <span className="trip-title">
                  {idea.title}
                  <ArrowRight size={18} />
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground">
                  {idea.stops.join("  ·  ")}
                </span>
                {prices?.[idea.slug] && (
                  <span className="text-sm font-medium">
                    Indicative · {prices[idea.slug]}
                  </span>
                )}
              </span>
            </button>
          )}
          <Save
            idea={idea}
            saved={saved.includes(idea.place)}
            toggle={() => toggle(idea)}
          />
        </li>
      ))}
    </ul>
  );
}
