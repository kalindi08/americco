"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Clock3,
  Compass,
  MapPin,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  filterQuery,
  lengthNames,
  styleNames,
  type Filters,
  type Length,
  type Style,
} from "./model";

function Choice({
  icon: Icon,
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  icon: LucideIcon;
  name: string;
  label: string;
  placeholder: string;
  options: [string, string][];
  value: string;
  onChange: (value: string) => void;
}) {
  const shown = options.find(([key]) => key === value)?.[1];
  return (
    <label className="finder-choice">
      <Icon className="choice-symbol" size={18} />
      <span>{label}</span>
      <span className="choice-value" aria-hidden="true">
        {shown ?? placeholder}
      </span>
      <select
        name={name}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown className="choice-arrow" size={18} />
    </label>
  );
}

// Without JavaScript the form still submits as a plain GET with the same keys.
export function HolidayFilters({
  value,
  destinations,
}: {
  value: Filters;
  destinations: [string, string][];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(value);
  return (
    <form
      role="search"
      aria-label="Filter holidays"
      className="filter-panel"
      action="/holidays"
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        const query = filterQuery({ ...draft, page: 1 });
        router.push(query.size ? `/holidays?${query}` : "/holidays");
      }}
    >
      <div className="finder">
        <Choice
          icon={MapPin}
          name="destination"
          label="Destination"
          placeholder="Anywhere"
          options={destinations}
          value={draft.destination}
          onChange={(destination) => setDraft({ ...draft, destination })}
        />
        <Choice
          icon={Compass}
          name="style"
          label="Travel style"
          placeholder="Any style"
          options={Object.entries(styleNames)}
          value={draft.style}
          onChange={(style) => setDraft({ ...draft, style: style as Style })}
        />
        <Choice
          icon={Clock3}
          name="length"
          label="Duration"
          placeholder="Any length"
          options={Object.entries(lengthNames)}
          value={draft.length}
          onChange={(length) =>
            setDraft({ ...draft, length: length as Length })
          }
        />
      </div>
      <Button type="submit" className="panel-action">
        <Search size={18} />
        Show holidays
      </Button>
    </form>
  );
}
