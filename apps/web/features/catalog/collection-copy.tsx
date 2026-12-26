"use client";

import { useId, useState } from "react";

export function CollectionCopy({
  short,
  more,
}: {
  short: string;
  more: string;
}) {
  const details = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className="collection-copy">
      <p>{short}</p>
      <div
        id={details}
        className={open ? "collection-more is-open" : "collection-more"}
      >
        <p>{more}</p>
      </div>
      <button
        type="button"
        className="text-action collection-read"
        aria-expanded={open}
        aria-controls={details}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
