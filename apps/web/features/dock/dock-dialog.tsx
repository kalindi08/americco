"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { motionMs, useExit } from "@/features/motion";

export function DockDialog({
  title,
  description,
  children,
  onDismiss,
  onRestore,
  wide = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onDismiss: () => void;
  onRestore: () => void;
  wide?: boolean;
}) {
  const { leaving, dismiss } = useExit(onDismiss, motionMs.sheet);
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
          className={
            wide
              ? "review-dialog dock-dialog is-wide"
              : "review-dialog dock-dialog"
          }
          data-state={state}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onRestore();
          }}
        >
          <div className="dock-dialog-head">
            <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close className="icon-control" aria-label="Close">
              <X size={18} />
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="dock-dialog-copy">
            {description}
          </DialogPrimitive.Description>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
