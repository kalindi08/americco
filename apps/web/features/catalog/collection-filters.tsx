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
import { Choice } from "./filters";
import { collectionHref, type CollectionFilters } from "./collections";
import {
  lengthNames,
  sortNames,
  styleNames,
  type Length,
  type Sort,
  type Style,
} from "./model";

export function CollectionFilterForm({
  value,
  destinations,
  priced,
}: {
  value: CollectionFilters;
  destinations: [string, string][];
  priced: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(value);
  const action = `/packages/${value.collection}`;
  return (
    <form
      role="search"
      aria-label={`Filter ${value.collection} packages`}
      className="filter-panel collection-filters"
      action={action}
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(collectionHref({ ...draft, page: 1 }));
      }}
    >
      <label className="collection-search">
        <Search size={18} />
        <span>Search</span>
        <input
          name="q"
          value={draft.q}
          maxLength={80}
          placeholder="Package title"
          onChange={(event) => setDraft({ ...draft, q: event.target.value })}
        />
      </label>
      <div className="finder">
        <Choice
          icon={MapPin}
          name="country"
          label="Country"
          placeholder="Any country"
          options={destinations}
          value={draft.country}
          onChange={(country) => setDraft({ ...draft, country })}
        />
        <Choice
          icon={Compass}
          name="style"
          label="Interest"
          placeholder="Any interest"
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
        <Choice
          icon={ChevronDown as LucideIcon}
          name="sort"
          label="Sort"
          placeholder="Editorial order"
          options={Object.entries(sortNames).filter(([key]) => key !== "rank")}
          value={draft.sort === "rank" ? "" : draft.sort}
          onChange={(sort) =>
            setDraft({ ...draft, sort: (sort || "rank") as Sort })
          }
        />
      </div>
      {priced && (
        <div className="collection-price">
          <label>
            Minimum price
            <input
              name="min_price"
              inputMode="numeric"
              value={draft.minPrice ?? ""}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  minPrice: Number(event.target.value) || undefined,
                })
              }
            />
          </label>
          <label>
            Maximum price
            <input
              name="max_price"
              inputMode="numeric"
              value={draft.maxPrice ?? ""}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  maxPrice: Number(event.target.value) || undefined,
                })
              }
            />
          </label>
        </div>
      )}
      <Button type="submit" className="panel-action">
        <Search size={18} />
        Show packages
      </Button>
    </form>
  );
}
