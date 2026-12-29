"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "./plan-action.css";

export function PlanArrows() {
  return (
    <span className="plan-arrows" aria-hidden="true">
      <ArrowRight size={18} />
      <ArrowRight size={18} />
    </span>
  );
}

// Chrome can defer :active until a tap ends. Track touch and pen without delaying navigation.
export function usePlanPress(duration = 450) {
  const [pressed, setPressed] = useState(false);
  const release = useRef<number | undefined>(undefined);
  const started = useRef(0);
  useEffect(() => () => clearTimeout(release.current), []);
  return {
    "data-pressed": pressed || undefined,
    onPointerDown(event: React.PointerEvent) {
      if (event.pointerType === "mouse") return;
      clearTimeout(release.current);
      started.current = event.timeStamp;
      setPressed(true);
    },
    onPointerUp(event: React.PointerEvent) {
      if (event.pointerType === "mouse") return;
      const remaining = Math.max(
        0,
        duration - (event.timeStamp - started.current),
      );
      release.current = window.setTimeout(() => setPressed(false), remaining);
    },
    onPointerCancel: () => setPressed(false),
  };
}

type Props = { className?: string; onClick?: () => void; href?: string };

export function PlanAction({ className = "", onClick, href }: Props) {
  const press = usePlanPress();
  const props = { className: "plan-fill " + className, onClick, ...press };
  const content = (
    <>
      Plan a trip
      <span className="plan-reveal" aria-hidden="true">
        Plan a trip
      </span>
      <PlanArrows />
    </>
  );
  return href ? (
    <Link {...props} href={href} prefetch={false}>
      {content}
    </Link>
  ) : (
    <button {...props} type="button" aria-haspopup="dialog">
      {content}
    </button>
  );
}
