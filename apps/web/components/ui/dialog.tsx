"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motionMs, useExit } from "@/features/motion";

// The CSS backdrop and :has() scroll lock keep the nonce-only style policy intact.
export function Dialog({
  title,
  description,
  children,
  onDismiss,
  onRestore,
  drawer = false,
  banner = false,
  preview = false,
  flightReview = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onDismiss: () => void;
  onRestore: () => void;
  drawer?: boolean;
  banner?: boolean;
  preview?: boolean;
  flightReview?: boolean;
}) {
  const sheet = drawer || flightReview;
  const { leaving, dismiss } = useExit(
    onDismiss,
    sheet ? motionMs.sheet : motionMs.modal,
  );
  const state = leaving ? "closed" : "open";
  return (
    <DialogPrimitive.Root
      open
      onOpenChange={(open) => {
        if (!open) dismiss();
      }}
    >
      <DialogPrimitive.Portal>
        <div className="dialog-shade" aria-hidden="true" data-state={state} />
        <DialogPrimitive.Content
          className={cn(
            "review-dialog",
            drawer && "menu-drawer",
            banner && "promo-dialog",
            flightReview && "air-review",
            preview && "preview-dialog",
          )}
          data-state={state}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onRestore();
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <DialogPrimitive.Title className="text-heading font-medium text-primary">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="icon-control -mt-1.5 -mr-2"
              aria-label="Close"
            >
              <X size={18} />
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="mb-6 text-sm leading-relaxed text-muted-foreground">
            {description}
          </DialogPrimitive.Description>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
