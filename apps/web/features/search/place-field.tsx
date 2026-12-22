"use client";

import { useState, type KeyboardEvent } from "react";
import { MapPin } from "lucide-react";
import { Cell } from "../flights/fields";
import { matchPlaces, region, type Place } from "./suggest";

/** A combobox that stays closed until the traveller types a city, state, country or code. */
export function PlaceField<T extends Place>({
  id,
  label,
  items,
  code,
  change,
  problem,
  kind = "airport",
}: {
  id: string;
  label: string;
  items: T[];
  code: string;
  change: (code: string) => void;
  problem?: string;
  kind?: "airport" | "city";
}) {
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const selected = items.find((item) => item.code === code);
  const matches = matchPlaces(items, query ?? "");
  const list = `${id}-options`;
  const option = (item: T) => `${list}-${item.code}`;
  const airport = kind === "airport";
  const noun = airport ? "airports" : "places";
  const shown = open && matches.length > 0;

  function close() {
    setActive(-1);
    setOpen(false);
  }
  function choose(item: T) {
    setQuery(null);
    change(item.code);
    close();
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!matches.length) return;
      event.preventDefault();
      setOpen(true);
      const next =
        event.key === "ArrowDown"
          ? (active + 1) % matches.length
          : active <= 0
            ? matches.length - 1
            : active - 1;
      setActive(next);
      const target = option(matches[next]!);
      requestAnimationFrame(() =>
        document.getElementById(target)?.scrollIntoView({ block: "nearest" }),
      );
    } else if (event.key === "Enter" && open) {
      const match = matches[active] ?? matches[0];
      if (match) {
        event.preventDefault();
        choose(match);
      } else close();
    }
  }

  return (
    <Cell
      label={label}
      htmlFor={id}
      invalid={!!problem}
      className="airport-field"
    >
      <input
        id={id}
        type="text"
        role="combobox"
        required
        spellCheck={false}
        autoComplete="off"
        maxLength={64}
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={list}
        aria-activedescendant={
          shown && matches[active] ? option(matches[active]) : undefined
        }
        aria-invalid={!!problem || undefined}
        aria-describedby={problem ? `${id}-problem` : `${id}-detail`}
        className="trip-value"
        value={query ?? selected?.city ?? ""}
        placeholder={airport ? "Type a city or country" : "Type a place"}
        onFocus={(e) => e.target.select()}
        onKeyDown={keys}
        onChange={(e) => {
          const text = e.target.value;
          setQuery(text);
          setOpen(!!text.trim());
          setActive(-1);
          // Typing always clears a previous choice. Only an exact airport code may be typed through.
          const exact = airport
            ? items.find((item) => item.code === text.trim().toUpperCase())
            : undefined;
          change(exact?.code ?? "");
        }}
        onBlur={() => {
          if (selected) setQuery(null);
          close();
        }}
      />
      <span className="trip-detail" id={`${id}-detail`}>
        {selected
          ? airport
            ? `${selected.code}, ${selected.name}`
            : region(selected)
          : airport
            ? "City, state, country or airport code"
            : "City, state or country"}
      </span>
      <div className="airport-menu" hidden={!open}>
        <ul role="listbox" id={list} aria-label={`${label} ${noun}`}>
          {matches.map((item, index) => (
            <li
              key={item.code}
              id={option(item)}
              role="option"
              aria-selected={active === index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(item)}
            >
              {airport ? <b>{item.code}</b> : <MapPin size={18} />}
              <span>
                {item.city}
                <small>
                  {[airport ? item.name : null, region(item)]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              </span>
            </li>
          ))}
        </ul>
        <p role="status" className={matches.length ? "sr-only" : undefined}>
          {!open
            ? null
            : matches.length
              ? `${matches.length} matching ${noun}`
              : airport
                ? "No matching airports. Try a city, state, country or airport code."
                : "No matching places. Try a city, state or country."}
        </p>
      </div>
    </Cell>
  );
}
