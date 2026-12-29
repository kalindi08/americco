"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePlanPress } from "./plan-action";
import { useExit } from "@/features/motion";
import "./trip-dialog.css";

export function TripLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const press = usePlanPress(100);
  return (
    <Dialog.Close asChild>
      <Link {...press} href={href} prefetch={false}>
        {children}
      </Link>
    </Dialog.Close>
  );
}

type ContentProps = { styles: ReactNode; enquiry?: ReactNode };

function TripContent({ styles, enquiry }: ContentProps) {
  const [guided, setGuided] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <div className="trip-heading">
        <Dialog.Title ref={heading} tabIndex={-1}>
          {guided ? "Customize your trip" : "Plan a trip"}
        </Dialog.Title>
        <Dialog.Close aria-label="Close">
          <X size={19} />
        </Dialog.Close>
      </div>
      <Dialog.Description>
        {guided
          ? "Share your preferences for a tailored itinerary."
          : "Choose a travel style to explore itineraries."}
      </Dialog.Description>
      {guided ? (
        enquiry
      ) : (
        <div className="trip-choices">
          {styles}
          {enquiry && (
            <button
              className="trip-customize"
              type="button"
              onClick={() => {
                setGuided(true);
                heading.current?.focus();
              }}
            >
              Customize your trip
            </button>
          )}
        </div>
      )}
    </>
  );
}

export function TripDialog({
  open,
  onDismiss,
  onRestore,
  ...content
}: ContentProps & {
  open: boolean;
  onDismiss: () => void;
  onRestore: () => void;
}) {
  const { leaving, dismiss, reset } = useExit(onDismiss);
  useEffect(() => {
    if (open) reset();
  }, [open, reset]);
  const state = leaving ? "closed" : "open";
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) dismiss();
      }}
    >
      <Dialog.Portal>
        <div
          className="dialog-shade trip-shade"
          aria-hidden="true"
          data-state={state}
        />
        <Dialog.Content
          className="review-dialog trip-dialog"
          data-state={state}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onRestore();
          }}
        >
          <TripContent {...content} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
