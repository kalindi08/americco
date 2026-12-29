"use client";

import { useRef, useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  describe,
  limits,
  partyLabel,
  travellers,
  type Party,
} from "../home/flights";

export function Cell({
  label,
  htmlFor,
  invalid,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`trip-cell ${className}`}
      data-invalid={invalid || undefined}
    >
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  );
}

export function DateField({
  id,
  label,
  value,
  min,
  max,
  problem,
  change,
}: {
  id: string;
  label: string;
  value: string;
  min: string;
  max?: string;
  problem?: string;
  change: (date: string) => void;
}) {
  const date = value ? describe(value) : null;
  return (
    <Cell label={label} htmlFor={id} invalid={!!problem} className="trip-date">
      {date ? (
        <>
          <span className="trip-value" key={value} aria-hidden="true">
            {date.day} <small>{date.month}</small>
          </span>
          <span className="trip-detail" aria-hidden="true">
            {date.weekday}
          </span>
        </>
      ) : (
        <span className="trip-value trip-empty" aria-hidden="true">
          Add date
        </span>
      )}
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        required
        aria-invalid={!!problem || undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        onChange={(e) => change(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {
            // Older engines keep the native date field.
          }
        }}
      />
    </Cell>
  );
}

const people = [
  ["adults", "Adults", "12 years and over"],
  ["children", "Children", "2 to 11 years"],
  ["infants", "Infants", "Under 2, on a lap"],
] as const;

export function TravellerField<T extends string>({
  party,
  cabin,
  cabins,
  label = (value) => value,
  change,
  problem,
  max = limits.travellers,
  allowChildren = true,
  allowInfants = true,
}: {
  party: Party;
  cabin: T;
  cabins: readonly T[];
  label?: (value: T) => string;
  change: (party: Party, cabin: T) => void;
  problem?: string;
  max?: number;
  allowChildren?: boolean;
  allowInfants?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const count = travellers(party);
  const { adults, infants } = party;
  return (
    <div className="trip-cell trip-party" data-invalid={!!problem || undefined}>
      <button
        ref={trigger}
        id="party"
        type="button"
        aria-haspopup="dialog"
        aria-describedby={problem ? "party-who party-problem" : "party-who"}
        onClick={() => setOpen(true)}
      >
        <span className="trip-label">Travellers &amp; class</span>
        <span key={count} className="trip-value">
          {count} <small>{count === 1 ? "Traveller" : "Travellers"}</small>
        </span>
        <span className="trip-detail">{label(cabin)}</span>
      </button>
      <span id="party-who" className="sr-only">
        {partyLabel(party)}
      </span>
      {open && (
        <Dialog
          title="Travellers and class"
          description={`Up to ${max} travellers.${allowInfants ? " Each infant travels with an adult." : ""}`}
          onDismiss={() => setOpen(false)}
          onRestore={() => trigger.current?.focus()}
        >
          <div className="counters">
            {people.map(([key, name, hint]) => {
              if (
                (key === "children" && !allowChildren) ||
                (key === "infants" && !allowInfants)
              )
                return null;
              const value = party[key];
              const less =
                key === "adults" ? value > Math.max(1, infants) : value > 0;
              const more =
                count < max && (key !== "infants" || infants < adults);
              const noun = name.toLowerCase();
              return (
                <div key={key} className="counter">
                  <p>
                    <b>{name}</b>
                    <span>{hint}</span>
                  </p>
                  <div>
                    <button
                      type="button"
                      className="icon-control"
                      aria-label={`Fewer ${noun}`}
                      disabled={!less}
                      onClick={() =>
                        change({ ...party, [key]: value - 1 }, cabin)
                      }
                    >
                      <Minus size={18} />
                    </button>
                    <output aria-live="polite" aria-label={`${value} ${noun}`}>
                      {value}
                    </output>
                    <button
                      type="button"
                      className="icon-control"
                      aria-label={`More ${noun}`}
                      disabled={!more}
                      onClick={() =>
                        change({ ...party, [key]: value + 1 }, cabin)
                      }
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <fieldset className="cabin-choice">
            <legend>Cabin class</legend>
            {cabins.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="cabin"
                  value={value}
                  checked={cabin === value}
                  onChange={() => change(party, value)}
                />
                {label(value)}
              </label>
            ))}
          </fieldset>
          <Button
            type="button"
            className="mt-6 w-full"
            onClick={() => setOpen(false)}
          >
            Done
          </Button>
        </Dialog>
      )}
    </div>
  );
}
