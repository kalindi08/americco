"use client";

import {
  ChevronDown,
  MapPin,
  Compass,
  Clock3,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ideas, styles, lengths, type Filters } from "./ideas";

function Choice({
  icon: Icon,
  label,
  options,
  placeholder,
  value,
  onChange,
}: {
  icon: LucideIcon;
  label: string;
  options: readonly string[];
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="finder-choice">
      <Icon className="choice-symbol" size={18} />
      <span>{label}</span>
      <span className="choice-value" aria-hidden="true">
        {value || placeholder}
      </span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown className="choice-arrow" size={18} />
    </label>
  );
}
export function Finder({
  value,
  change,
  search,
}: {
  value: Filters;
  change: (value: Filters) => void;
  search: () => void;
}) {
  return (
    <form
      id="finder"
      role="search"
      aria-label="Find sample holidays"
      className="finder"
      onSubmit={(e) => {
        e.preventDefault();
        search();
      }}
    >
      <Choice
        label="Destination"
        icon={MapPin}
        placeholder="Where to?"
        value={value.place}
        options={ideas.map((idea) => idea.place).sort()}
        onChange={(place) => change({ ...value, place })}
      />
      <Choice
        label="Travel style"
        icon={Compass}
        placeholder="Any style"
        value={value.style}
        options={styles}
        onChange={(style) => change({ ...value, style })}
      />
      <Choice
        label="Duration"
        icon={Clock3}
        placeholder="Any length"
        value={value.length}
        options={lengths}
        onChange={(length) => change({ ...value, length })}
      />
      <div className="finder-submit">
        <Button type="submit" className="panel-action">
          <Search size={18} />
          Search holidays
        </Button>
      </div>
    </form>
  );
}
