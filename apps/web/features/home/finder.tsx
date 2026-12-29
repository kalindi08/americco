"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  MapPin,
  Compass,
  Clock3,
  CalendarDays,
  UsersRound,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  collectionById,
  collectionHref,
  readCollectionFilters,
} from "../catalog/collections";
import { categoryNames, lengthNames, type Category } from "../catalog/model";
import { ideas, styles, lengths, type Filters } from "./ideas";
import { Preference, Scenery, Segments } from "./ticket";
import type { Photograph } from "./photography";

export type PlannerPlace = {
  name: string;
  country: string;
  categories: Category[];
  photo?: Photograph;
};
const categories = Object.keys(categoryNames) as Category[];
const months = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const samples: PlannerPlace[] = ideas.map((item) => ({
  name: item.place,
  country: item.region,
  photo: item.photo,
  categories: [item.placeSlug.startsWith("india/") ? "india" : "international"],
}));

export function Finder({
  value,
  change,
  search,
  today,
  places,
}: {
  value: Filters;
  change: (value: Filters) => void;
  search: () => void;
  today: string;
  places?: PlannerPlace[];
}) {
  const router = useRouter();
  const [chosen, setChosen] = useState<Category>("israel");
  const [month, setMonth] = useState("");
  const [guests, setGuests] = useState("2 adults");
  const list = places ?? samples;
  const selected =
    list.find((p) => p.name === value.place && p.categories.includes(chosen)) ??
    list.find((p) => p.name === value.place);
  const category =
    selected && !selected.categories.includes(chosen)
      ? (selected.categories[0] ?? chosen)
      : chosen;
  const options = Array.from(
    new Set(
      list
        .filter((item) => item.categories.includes(category))
        .map((item) => item.name),
    ),
  ).sort();
  const start = new Date(today);
  const dates = Array.from({ length: 12 }, (_, offset) => {
    const date = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + offset, 1),
    );
    return {
      value: date.toISOString().slice(0, 7),
      label: months.format(date),
    };
  });
  const name = categoryNames[category];
  const cover = selected?.photo ?? collectionById(category).photo;
  function submit() {
    const filters = readCollectionFilters(category, {
      q: value.place,
      style: value.style.toLowerCase(),
      length: Object.entries(lengthNames).find(
        ([, label]) => label === value.length,
      )?.[0],
      month: dates.find((item) => item.label === month)?.value,
      adults: guests.split(" ")[0],
    });
    router.push(collectionHref(filters));
  }
  return (
    <form
      id="finder"
      role="search"
      aria-label="Find holidays"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="ticket-options">
        <Segments
          label="Holiday category"
          name="holiday-category"
          options={Object.values(categoryNames)}
          selected={name}
          change={(label) => {
            const next = categories.find(
              (key) => categoryNames[key] === label,
            )!;
            setChosen(next);
            change({ ...value, place: "" });
          }}
        />
        {!places && (
          <button type="button" className="planner-link" onClick={search}>
            Search holidays
          </button>
        )}
      </div>
      <div className="trip-row holiday-ticket">
        <label className="holiday-place">
          <Scenery name={cover} />
          <span>Explore packages</span>
          <strong data-long={(value.place || name).length > 12 || undefined}>
            {value.place || name} <ChevronDown size={22} />
          </strong>
          <span>
            <MapPin size={20} />
            {selected?.country ?? "All destinations"}
          </span>
          <select
            aria-label="Destination"
            value={value.place}
            onChange={(e) => change({ ...value, place: e.target.value })}
          >
            <option value="">All {name} packages</option>
            {options.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>
        </label>
        <div className="ticket-fields">
          <Preference
            label="Travel month"
            icon={CalendarDays}
            choices={dates.map((item) => item.label)}
            value={month}
            placeholder="Any month"
            change={setMonth}
          />
          <Preference
            label="Duration"
            icon={Clock3}
            choices={lengths}
            value={value.length}
            placeholder="Any length"
            change={(length) => change({ ...value, length })}
          />
          <Preference
            label="Travellers"
            icon={UsersRound}
            choices={Array.from({ length: 9 }, (_, i) =>
              i === 0 ? "1 adult" : i + 1 + " adults",
            )}
            value={guests}
            change={setGuests}
          />
          <Preference
            label="Holiday style"
            icon={Landmark}
            choices={styles}
            value={value.style}
            placeholder="Any style"
            change={(style) => change({ ...value, style })}
          />
          <Button type="submit" className="panel-action">
            <Compass size={21} />
            View packages
          </Button>
        </div>
      </div>
    </form>
  );
}
