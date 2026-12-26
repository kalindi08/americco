import {
  BedDouble,
  Bus,
  Camera,
  Check,
  Landmark,
  Plane,
  Shield,
  Utensils,
} from "lucide-react";

export function inclusionKind(label: string) {
  const value = label.toLowerCase();
  if (/hotel|stay|accommodation|room/.test(value)) return "stay";
  if (/flight|airfare|air fare/.test(value)) return "flight";
  if (/transfer|transport|coach|car|rail|train/.test(value)) return "transfer";
  if (/meal|breakfast|lunch|dinner|food/.test(value)) return "meal";
  if (/insur/.test(value)) return "cover";
  if (/sight|tour|ticket|entry|guide/.test(value)) return "visit";
  if (/temple|heritage|museum/.test(value)) return "culture";
  return "other";
}

const icons = {
  stay: BedDouble,
  flight: Plane,
  transfer: Bus,
  meal: Utensils,
  cover: Shield,
  visit: Camera,
  culture: Landmark,
  other: Check,
} as const;

export function InclusionList({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="tour-inclusions">
      {items.map((entry) => {
        const Icon = icons[inclusionKind(entry)];
        return (
          <li key={entry}>
            <Icon size={14} aria-hidden="true" />
            <span>{entry}</span>
          </li>
        );
      })}
    </ul>
  );
}
