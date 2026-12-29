"use client";
import { useKeyboardSpace } from "@/features/form/keyboard";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Church,
  Landmark,
  Mountain,
  Search,
  TreePalm,
  Trees,
  X,
} from "lucide-react";
import { ComboboxField } from "@/features/form/fields";
import {
  Photo,
  isPhotograph,
  type Photograph,
} from "@/features/home/photography";

const featured: Record<string, [Photograph, typeof Trees, string]> = {
  israel: ["israel-jerusalem", Church, "Jerusalem"],
  india: ["india-agra", Landmark, "Agra"],
  indonesia: ["bali", TreePalm, "Bali"],
  kenya: ["kenya-amboseli", Trees, "Amboseli"],
};
export function CountryChoice({
  choices,
  initial,
  experience,
}: {
  choices: { value: string; label: string }[];
  initial: string;
  experience?: string;
}) {
  useKeyboardSpace();
  const [choice, setChoice] = useState(
    choices.find((c) => c.value === initial)?.value ?? "",
  );
  const [reset, setReset] = useState(0);
  const popular = Array.from(
    new Set([...Object.keys(featured), ...choices.map((c) => c.value)]),
  )
    .filter(
      (k) =>
        choices.some((c) => c.value === k) && (featured[k] || isPhotograph(k)),
    )
    .slice(0, 4);
  function select(value: string) {
    setChoice(value);
    const url = new URL(location.href);
    url.searchParams.delete("destination");
    if (value) url.searchParams.set("choice", value);
    else url.searchParams.delete("choice");
    window.history.replaceState(window.history.state, "", url);
  }
  return (
    <form className="country-choice" method="get" action="/customize">
      <h1>Choose a destination.</h1>
      {!choices.length ? (
        <p role="status">
          No destinations available.{" "}
          <a href="/customize">Reload destinations</a>
        </p>
      ) : (
        <>
          <input type="hidden" name="destination" value={choice} />
          {experience && (
            <input type="hidden" name="experience" value={experience} />
          )}
          <div className="country-search">
            <Search />
            <ComboboxField
              key={reset}
              id="destination"
              label="Destination"
              placeholder="Search by country"
              options={choices}
              value={choice}
              onChange={select}
            />
            <button
              aria-label="Clear destination"
              type="button"
              onClick={() => {
                select("");
                setReset(reset + 1);
                requestAnimationFrame(() =>
                  document.getElementById("destination")?.focus(),
                );
              }}
            >
              <X />
            </button>
          </div>
          {popular.length > 0 && (
            <>
              <h2>Popular choices</h2>
              <div className="country-grid">
                {popular.map((key) => {
                  const [photo, Icon, caption] = featured[key] ?? [
                    key,
                    Mountain,
                    "",
                  ];
                  if (!isPhotograph(photo)) return null;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={key === choice}
                      onClick={() => {
                        select(key);
                        setReset(reset + 1);
                      }}
                    >
                      <Photo
                        name={photo}
                        decorative
                        sizes="(max-width:660px) 46vw, 300px"
                      />
                      <span>
                        <Icon aria-hidden="true" />
                        {choices.find((c) => c.value === key)?.label}
                      </span>
                      {caption && <small>{caption}</small>}
                      {key === choice && <Check aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <button className="country-next" type="submit" disabled={!choice}>
            Continue <ArrowRight />
          </button>
        </>
      )}
    </form>
  );
}
