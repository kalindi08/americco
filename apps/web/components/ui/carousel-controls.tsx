import { ChevronLeft, ChevronRight } from "lucide-react";
import { MorphingArrowButton } from "./morphing-arrow-button";

type ControlsProps = {
  label: string;
  controls: "plain" | "morph";
  canPrev: boolean;
  canNext: boolean;
  move: (step: -1 | 1) => void;
};

export function CarouselControls({
  label,
  controls,
  canPrev,
  canNext,
  move,
}: ControlsProps) {
  return (
    <div className="package-carousel-controls">
      {([-1, 1] as const).map((step) => {
        const previous = step === -1;
        const Icon = previous ? ChevronLeft : ChevronRight;
        const name = `${previous ? "Previous" : "Next"} ${label}`;
        const disabled = previous ? !canPrev : !canNext;
        const onClick = () => move(step);
        return controls === "plain" ? (
          <button
            key={step}
            type="button"
            className="tour-icon"
            aria-label={name}
            disabled={disabled}
            onClick={onClick}
          >
            <Icon size={18} />
          </button>
        ) : (
          <MorphingArrowButton
            key={step}
            direction={previous ? "left" : "right"}
            label={name}
            disabled={disabled}
            onClick={onClick}
          />
        );
      })}
    </div>
  );
}
