"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motionMs, prefersReducedMotion } from "./tokens";

export function useExit(onDone: () => void, duration: number = motionMs.modal) {
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  const timer = useRef(0);
  const closing = useRef(false);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function dismiss() {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) {
      done.current();
      return;
    }
    setLeaving(true);
    timer.current = window.setTimeout(() => done.current(), duration);
  }
  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    closing.current = false;
    setLeaving(false);
  }, []);
  return { leaving, dismiss, reset };
}
