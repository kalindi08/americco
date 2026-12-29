"use client";

import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type MorphingArrowButtonProps = {
  direction: "left" | "right";
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

// Keep the hit area anchored at the inner edge so hovering never moves
// the neighbouring control or shifts a carousel's contents.
export function MorphingArrowButton({
  direction,
  label,
  disabled,
  onClick,
  className,
}: MorphingArrowButtonProps) {
  const left = direction === "left";
  const Icon = left ? ChevronLeft : ChevronRight;
  const reduce = useReducedMotion();
  const expand = !disabled && !reduce ? "expanded" : "rest";
  const transition = { duration: 0.3, ease: "easeInOut" } as const;
  return (
    <span className="morph-arrow-slot" data-direction={direction}>
      <motion.button
        type="button"
        className={cn("morph-arrow", className)}
        aria-label={label ?? (left ? "Previous" : "Next")}
        disabled={disabled}
        onClick={onClick}
        initial={false}
        animate="rest"
        whileHover={expand}
        whileFocus={expand}
        whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
        transition={transition}
        variants={{
          rest: { width: 44, borderRadius: "22px 22px 22px 22px" },
          expanded: {
            width: 82,
            borderRadius: left ? "22px 10px 10px 22px" : "10px 22px 22px 10px",
          },
        }}
      >
        <motion.span
          aria-hidden="true"
          className="morph-arrow-line"
          transition={transition}
          variants={{ rest: { scaleX: 0 }, expanded: { scaleX: 1 } }}
        />
        <motion.span
          aria-hidden="true"
          className="morph-arrow-icon"
          transition={transition}
          variants={{ rest: { x: 0 }, expanded: { x: left ? -19 : 19 } }}
        >
          <Icon size={20} />
        </motion.span>
      </motion.button>
    </span>
  );
}

export default MorphingArrowButton;
