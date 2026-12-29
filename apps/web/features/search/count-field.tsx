"use client";

import { useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export type Counter = {
  key: string;
  name: string;
  hint: string;
  value: number;
  min: number;
  max: number;
};

/** A summary cell that opens a dialog of +/− counters. */
export function CountField({
  id,
  label,
  value,
  unit,
  detail,
  title,
  description,
  counters,
  change,
  problem,
}: {
  id: string;
  label: string;
  value: number;
  unit: string;
  detail: string;
  title: string;
  description: string;
  counters: Counter[];
  change: (key: string, value: number) => void;
  problem?: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="trip-cell trip-party" data-invalid={!!problem || undefined}>
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-describedby={problem ? `${id}-who ${id}-problem` : `${id}-who`}
        onClick={() => setOpen(true)}
      >
        <span className="trip-label">{label}</span>
        <span className="trip-value" key={value + detail}>
          {value} <small>{unit}</small>
        </span>
        <span className="trip-detail" id={`${id}-who`}>
          {detail}
        </span>
      </button>
      {open && (
        <Dialog
          title={title}
          description={description}
          onDismiss={() => setOpen(false)}
          onRestore={() => trigger.current?.focus()}
        >
          <div className="counters">
            {counters.map((counter) => {
              const noun = counter.name.toLowerCase();
              return (
                <div key={counter.key} className="counter">
                  <p>
                    <b>{counter.name}</b>
                    <span>{counter.hint}</span>
                  </p>
                  <div>
                    <button
                      type="button"
                      className="icon-control"
                      aria-label={`Fewer ${noun}`}
                      disabled={counter.value <= counter.min}
                      onClick={() => change(counter.key, counter.value - 1)}
                    >
                      <Minus size={18} />
                    </button>
                    <output
                      aria-live="polite"
                      aria-label={`${counter.value} ${noun}`}
                    >
                      {counter.value}
                    </output>
                    <button
                      type="button"
                      className="icon-control"
                      aria-label={`More ${noun}`}
                      disabled={counter.value >= counter.max}
                      onClick={() => change(counter.key, counter.value + 1)}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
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
