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
import { Photo, type Photograph } from "../home/photography";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  filterQuery,
  lengthNames,
  styleNames,
  type Filters,
  type Length,
  type Style,
} from "./model";

export function Choice({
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
      className="directory-search"
      action="/holidays"
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        const query = filterQuery({ ...draft, page: 1 });
        router.push(query.size ? `/holidays?${query}` : "/holidays");
      }}
    >
      <label className="finder-choice finder-text">
        <Search className="choice-symbol" size={18} aria-hidden="true" />
        <span>Search</span>
        <input
          type="search"
          name="q"
          maxLength={80}
          placeholder="Trip or place"
          value={draft.q ?? ""}
          onChange={(event) => setDraft({ ...draft, q: event.target.value })}
        />
      </label>
      <PhotoChoices
        title="Choose a travel style"
        options={Object.entries(styleNames)}
        photos={{
          beach: "krabi",
          mountains: "alpine",
          culture: "jaipur",
          city: "skyline",
        }}
        value={draft.style}
        onChange={(style) => setDraft({ ...draft, style: style as Style })}
      />
      <div className="browse-fields">
        <Choice
          icon={MapPin}
          name="country"
          label="Destination"
          placeholder="Anywhere"
          options={destinations}
          value={draft.country}
          onChange={(country) => setDraft({ ...draft, country })}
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
        <Button type="submit" className="browse-submit">
          <Search size={18} />
          Show holidays
        </Button>
      </div>
    </form>
  );
}

export function PhotoChoices({
  title,
  options,
  photos,
  value,
  onChange,
}: {
  title: string;
  options: [string, string][];
  photos: Record<string, Photograph>;
  value: string;
  onChange: (key: string) => void;
}) {
  if (!options.length) return null;
  return (
    <fieldset className="browse-picks">
      <legend>{title}</legend>
      <div className="browse-tiles">
        {options.map(([key, name]) => {
          const selected = value === key;
          const image = photos[key];
          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? "" : key)}
            >
              {image && (
                <Photo
                  name={image}
                  decorative
                  sizes="(max-width:640px) 46vw, 300px"
                />
              )}
              <span>{name}</span>
              {selected && <Check size={24} aria-hidden />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
