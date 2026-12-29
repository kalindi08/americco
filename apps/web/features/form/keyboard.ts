"use client";
import { useEffect } from "react";

// Fixed suggestion sheets must follow the visible viewport when a keyboard opens.
export function useKeyboardSpace() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const el = document.activeElement;
      if (
        !(el instanceof HTMLInputElement) ||
        el.role !== "combobox" ||
        innerWidth >= 768
      )
        return;
      const host = el.parentElement;
      if (!host) return;
      host.style.setProperty(
        "--keyboard-gap",
        Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + "px",
      );
      host.style.setProperty(
        "--suggestion-height",
        Math.floor(viewport.height * 0.37) + "px",
      );
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    document.addEventListener("focusin", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.removeEventListener("focusin", update);
    };
  }, []);
}
