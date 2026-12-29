"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, Globe2, MapPinned, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { continentPhotos } from "./continent-photos";
import { PhotoChoices, Choice } from "../catalog/filters";
import { directoryHref, type Directory } from "./model";

// Without JavaScript the form still submits as a plain GET with the same keys.
export function DirectoryFilters({
  value,
  continents,
  regions,
  interests,
}: {
  value: Directory;
  continents: [string, string][];
  regions: { slug: string; name: string; continent: string }[];
  interests: [string, string][];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(value);
  const nearby = regions
    .filter((item) => !draft.continent || item.continent === draft.continent)
    .map((item): [string, string] => [item.slug, item.name]);
  return (
    <form
      role="search"
      aria-label="Find a destination"
      className="directory-search"
      action="/destinations"
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        router.push(directoryHref({ ...draft, q: draft.q.trim(), page: 1 }));
      }}
    >
      <label className="finder-choice finder-text">
        <Search className="choice-symbol" size={18} aria-hidden="true" />
        <span>Search</span>
        <input
          type="search"
          name="q"
          value={draft.q}
          maxLength={64}
          pattern="[\p{L}\p{M} .'\-]*"
          placeholder="Country or city"
          autoComplete="off"
          onChange={(event) => setDraft({ ...draft, q: event.target.value })}
        />
      </label>
      <PhotoChoices
        title="Explore by continent"
        options={continents}
        photos={continentPhotos}
        value={draft.continent}
        onChange={(continent) => setDraft({ ...draft, continent, region: "" })}
      />
      <div className="browse-fields">
        <Choice
          icon={Globe2}
          name="continent"
          label="Continent"
          placeholder="Anywhere"
          options={continents}
          value={draft.continent}
          onChange={(continent) =>
            setDraft({ ...draft, continent, region: "" })
          }
        />
        {nearby.length > 0 && (
          <Choice
            icon={MapPinned}
            name="region"
            label="Region"
            placeholder="Any region"
            options={nearby}
            value={draft.region}
            onChange={(region) => setDraft({ ...draft, region })}
          />
        )}
        <Choice
          icon={Compass}
          name="interest"
          label="Interest"
          placeholder="Any interest"
          options={interests}
          value={draft.interest}
          onChange={(interest) => setDraft({ ...draft, interest })}
        />
        <Button type="submit" className="browse-submit">
          <Search size={18} />
          Show destinations
        </Button>
      </div>
    </form>
  );
}
