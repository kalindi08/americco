"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describe, partyLabel } from "../home/flights";
import { readPlan, clearPlan } from "./planner-transfer";
import { RouteLine } from "./route-line";
import { FlightSearchForm } from "./search-form";
import {
  cabinNames,
  initialSearch,
  type LegSummary,
  type Options,
  type Preview,
  type Sample,
  type Search,
} from "./search";

const messages = {
  empty:
    "No sample flights match. Try different airports or dates, or turn off direct flights only.",
  invalid:
    "Check the airports, travel dates and travellers. Refresh the page if your dates are out of range.",
  timeout: "The flight preview took too long. Please try again.",
  unavailable:
    "The flight preview is temporarily unavailable. Please try again.",
  disabled:
    "Sample flight search is disabled. You can still use the trip planner.",
  limited: "Too many searches. Please wait a minute before trying again.",
  expired: "This example has expired. Search again for a fresh preview.",
};

function Journey({
  name,
  leg,
  from,
  to,
}: {
  name: string;
  leg: LegSummary;
  from: string;
  to: string;
}) {
  const minutes = leg.duration_minutes;
  return (
    <div className="example-journey">
      <h3>{name}</h3>
      <div className="example-times">
        <div>
          <b>{from}</b>
          <time dateTime={leg.departure}>{leg.departure.slice(11, 16)}</time>
          <small>{describe(leg.departure.slice(0, 10)).full}</small>
        </div>
        <div className="example-duration">
          {Math.floor(minutes / 60)}h {minutes % 60}m
          <RouteLine />
          {leg.connections.length
            ? `Via ${leg.connections.join(", ")}`
            : "Direct"}
        </div>
        <div>
          <b>{to}</b>
          <time dateTime={leg.arrival}>{leg.arrival.slice(11, 16)}</time>
          <small>{describe(leg.arrival.slice(0, 10)).full}</small>
        </div>
      </div>
    </div>
  );
}

function Example({ sample, search }: { sample: Sample; search: Search }) {
  const price = new Intl.NumberFormat("en-IN", {
    currency: "INR",
    style: "currency",
    minimumFractionDigits: 0,
  }).format(sample.price_minor / 100);
  return (
    <>
      <h2>Sample itinerary</h2>
      <p>
        Development only. Times are local to each airport. No seats or fares
        have been checked.
      </p>
      <div className="example-card">
        <div>
          <Journey
            name="Outbound"
            from={search.origin}
            to={search.destination}
            leg={sample.outbound}
          />
          {sample.inbound && (
            <Journey
              name="Return"
              from={search.destination}
              to={search.origin}
              leg={sample.inbound}
            />
          )}
        </div>
        <div className="example-price">
          <b>Test total · not a fare</b>
          <strong>{price}</strong>
          <p>
            {partyLabel(search.passengers)} · {cabinNames[search.cabin]}
          </p>
          <p>Booking and payment are disabled</p>
          <div className="handoff-unavailable">
            <p role="status">
              FastMyTrip handoff is unavailable. This preview cannot open a
              booking or send passenger details.
            </p>
            <Button type="button" disabled>
              Continue to FastMyTrip
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export function Discovery({
  options,
  previewAction,
  to,
}: {
  options: Options;
  previewAction: (search: Search) => Promise<Preview>;
  to?: string;
}) {
  const [search, setSearch] = useState(() => readPlan(options, to));
  useEffect(clearPlan, []);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (preview && preview.state !== "expired") feedback.current?.focus();
    if (preview?.state !== "sample") return;
    const expires = Date.parse(preview.sample.expires_at);
    const checkExpiry = () => {
      if (Date.now() >= expires) setPreview({ state: "expired" });
    };
    const timer = window.setTimeout(
      checkExpiry,
      Math.max(0, expires - Date.now()),
    );
    document.addEventListener("visibilitychange", checkExpiry);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkExpiry);
    };
  }, [preview]);

  function change(next: Search) {
    setPreview(null);
    setSearch(next);
    // Only persist the public airport prefill. Leave all private criteria out of the URL.
    if (
      next.destination === search.destination ||
      !options.airports.some((item) => item.code === next.destination)
    )
      return;
    const url = new URL(window.location.href);
    if (next.destination === initialSearch(options).destination)
      url.searchParams.delete("to");
    else url.searchParams.set("to", next.destination);
    if (url.href !== window.location.href)
      window.history.replaceState(null, "", url);
  }
  async function submit(criteria: Search) {
    setPreview(null);
    setBusy(true);
    try {
      setPreview(await previewAction(criteria));
    } catch {
      setPreview({ state: "unavailable" });
    } finally {
      setBusy(false);
    }
  }

  // These shortcuts fill the local form only. They never trigger a search.
  const shortcuts = [
    ["DEL", "SIN"],
    ["BOM", "DXB"],
    ["DEL", "DPS"],
  ] as const;
  return (
    <>
      <FlightSearchForm
        options={options}
        value={search}
        change={change}
        submit={submit}
        busy={busy}
      />
      <div
        className="flight-feedback container-page"
        ref={feedback}
        tabIndex={-1}
      >
        {busy ? (
          <p role="status" className="sample-pending">
            Checking sample routes…
          </p>
        ) : preview?.state === "sample" ? (
          <Example search={search} sample={preview.sample} />
        ) : (
          <>
            {preview && (
              <p role="status" className="flight-message">
                {messages[preview.state]}
              </p>
            )}
            {preview &&
              !["empty", "disabled", "invalid", "limited"].includes(
                preview.state,
              ) && (
                <Button
                  className="mt-4"
                  type="submit"
                  form="discovery-search"
                  variant="outline"
                >
                  Try again
                </Button>
              )}
            {(!preview || preview.state === "empty") && (
              <section
                className="flight-shortcuts"
                aria-labelledby="shortcut-title"
              >
                <h2 id="shortcut-title">Try a sample route</h2>
                <p>
                  Choose a route to fill in the airports, then adjust your
                  dates.
                </p>
                <div>
                  {shortcuts.map(([origin, destination]) => {
                    const from = options.airports.find(
                      (a) => a.code === origin,
                    );
                    const to = options.airports.find(
                      (a) => a.code === destination,
                    );
                    if (!from || !to) return null;
                    return (
                      <button
                        key={origin + destination}
                        type="button"
                        onClick={() => {
                          change({ ...search, origin, destination });
                          document.getElementById("departure")?.focus();
                        }}
                      >
                        <span>
                          {from.city} <ArrowRight size={18} />
                          <span className="sr-only">to</span> {to.city}
                        </span>
                        <small>
                          {origin} – {destination}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
