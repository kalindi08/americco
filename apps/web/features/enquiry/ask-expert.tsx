import { ArrowRight } from "lucide-react";

export const askTitle = "Ask an expert";
export const askDescription =
  "An Americco Holidays planner can help shape this trip. Nothing is booked.";

export function AskExpert({ onAsk }: { onAsk: () => void }) {
  return (
    <div className="expert-ask">
      <p>Prefer a person to plan this?</p>
      <button
        id="ask-expert"
        type="button"
        className="text-action"
        onClick={onAsk}
      >
        Ask an expert
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
