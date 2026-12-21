"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Heart,
  Menu,
  Mountain,
  Palmtree,
  Landmark,
  Building2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Spotlight } from "./spotlight";
import { Photo } from "./photography";
import { Finder } from "./finder";
import {
  filters,
  ideas,
  itineraries,
  matches,
  styles,
  type Idea,
  type Filters,
} from "./ideas";

const navigation = [
  ["Home", "home"],
  ["Destinations", "destinations"],
  ["Holiday packages", "holidays"],
  ["Travel guide", "guide"],
] as const;
const styleIcons = {
  Beach: Palmtree,
  Mountains: Mountain,
  Culture: Landmark,
  City: Building2,
};
type Panel = "menu" | "saved" | "plan" | "preview" | Idea;
const preview =
  "Local design preview. All itineraries are examples. Booking and payment are disabled.";

function focusSection(id: string) {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: "start" });
}

function Save({
  idea,
  saved,
  toggle,
}: {
  idea: Idea;
  saved: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      className="icon-control save-idea"
      aria-label={`Save ${idea.place}`}
      aria-pressed={saved}
      onClick={toggle}
    >
      <Heart size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

function Cards({
  list,
  places,
  open,
  saved,
  toggle,
}: {
  list: Idea[];
  places?: boolean;
  open: (idea: Idea) => void;
  saved: string[];
  toggle: (idea: Idea) => void;
}) {
  return (
    <ul className={places ? "destination-grid" : "holiday-grid"}>
      {list.map((idea) => (
        <li key={idea.place} className="trip-card">
          <button
            type="button"
            className="card-action"
            onClick={() => open(idea)}
            aria-label={places ? `Explore ${idea.place}` : undefined}
          >
            <span className="card-photo">
              <Photo name={places ? idea.photo : idea.cover} />
            </span>
            {places ? (
              <span className="place-title">
                {idea.place}
                <ArrowUpRight size={22} />
              </span>
            ) : (
              <span className="trip-text">
                <span className="flex items-center gap-2 text-sm font-medium text-accent">
                  <CalendarDays size={16} />
                  {idea.days} days <span aria-hidden="true">·</span>
                  {idea.style}
                </span>
                <span className="trip-title">
                  {idea.title}
                  <ArrowUpRight size={20} />
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground">
                  {idea.stops.join("  ·  ")}
                </span>
              </span>
            )}
          </button>
          <Save
            idea={idea}
            saved={saved.includes(idea.place)}
            toggle={() => toggle(idea)}
          />
        </li>
      ))}
    </ul>
  );
}

export function Explorer({ brand }: { brand: ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [selection, setSelection] = useState<Filters | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const destination = useRef<string | null>(null);
  const results = selection
    ? itineraries.filter((idea) => matches(idea, selection))
    : itineraries.slice(0, 3);

  function toggle(idea: Idea) {
    setSaved((previous) =>
      previous.includes(idea.place)
        ? previous.filter((place) => place !== idea.place)
        : [...previous, idea.place],
    );
  }
  function open(next: Panel) {
    if (!panel)
      trigger.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    setPanel(next);
  }
  function restore() {
    if (destination.current) focusSection(destination.current);
    else trigger.current?.focus();
    destination.current = null;
  }
  function navigate(id: string) {
    if (panel) {
      destination.current = id;
      setPanel(null);
    } else requestAnimationFrame(() => focusSection(id));
  }
  function search(value: Filters) {
    setSelection(value);
    setDraft(value);
    navigate("holidays");
  }

  const links = navigation.map(([name, id]) => (
    <a
      key={id}
      href={`#${id}`}
      onClick={(event) => {
        if (panel === "menu") {
          event.preventDefault();
          navigate(id);
        }
      }}
    >
      {name}
    </a>
  ));
  const cardActions = { open, saved, toggle };
  return (
    <>
      <a className="skip-link" href="#finder">
        Skip to holiday search
      </a>
      <header className="site-header">
        <div className="container-page header-inner">
          <div className="brand-group">
            <a href="#home">{brand}</a>
            <button
              className="preview-link"
              type="button"
              onClick={() => open("preview")}
            >
              Preview
            </button>
          </div>
          <nav className="desktop-nav" aria-label="Main">
            {links}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="saved-link"
              aria-label={`Saved ${saved.length} ${saved.length === 1 ? "holiday" : "holidays"}`}
              onClick={() => open("saved")}
            >
              <Heart size={20} fill={saved.length ? "currentColor" : "none"} />
              <span>Saved</span>
              {saved.length > 0 && <b>{saved.length}</b>}
            </button>
            <Button className="plan-action" onClick={() => open("plan")}>
              Plan a trip <ArrowUpRight size={17} />
            </Button>
            <button
              className="icon-control open-menu"
              type="button"
              aria-label="Open menu"
              onClick={() => open("menu")}
            >
              <Menu size={25} />
            </button>
          </div>
        </div>
      </header>
      <main>
        <Spotlight />
        <Finder value={draft} change={setDraft} search={() => search(draft)} />
        <section
          className="container-page home-section"
          aria-labelledby="destinations"
        >
          <div className="section-heading">
            <h2 id="destinations" tabIndex={-1}>
              Featured destinations
            </h2>
            <button
              className="text-action"
              aria-expanded={expanded}
              aria-controls="destination-list"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                "Show fewer"
              ) : (
                <>
                  View all
                  <span className="hidden sm:inline"> destinations</span>
                </>
              )}
              <ArrowRight size={18} />
            </button>
          </div>
          <div id="destination-list">
            <Cards
              places
              list={expanded ? ideas : ideas.slice(0, 4)}
              {...cardActions}
            />
          </div>
        </section>
        <section
          className="container-page home-section holidays"
          aria-labelledby="holidays"
        >
          <div className="section-heading">
            <h2 id="holidays" tabIndex={-1}>
              {selection ? "Holiday results" : "Holiday packages"}
            </h2>
            {selection ? (
              <button
                className="text-action"
                onClick={() => {
                  setSelection(null);
                  setDraft(filters);
                  navigate("holidays");
                }}
              >
                Reset <X size={17} />
              </button>
            ) : (
              <button className="text-action" onClick={() => search(filters)}>
                View all<span className="hidden sm:inline"> holidays</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>
          <p className="results-note" role="status">
            {selection
              ? `${results.length} sample ${results.length === 1 ? "match" : "matches"} · ${Object.values(selection).filter(Boolean).join(" · ") || "All destinations"}`
              : "Sample itineraries for this preview. No live prices or availability."}
          </p>
          {results.length ? (
            <Cards list={results} {...cardActions} />
          ) : (
            <div className="no-results">
              <h3>No sample holidays match these filters.</h3>
              <Button variant="outline" onClick={() => search(filters)}>
                Show all holidays
              </Button>
            </div>
          )}
          {selection && (
            <button
              className="text-action mt-4"
              onClick={() => document.querySelector("select")?.focus()}
            >
              Edit search
              <ArrowRight size={18} />
            </button>
          )}
        </section>
      </main>
      {panel && (
        <Dialog
          key={typeof panel === "string" ? panel : panel.place}
          drawer={panel === "menu"}
          title={
            typeof panel === "string"
              ? {
                  menu: "Explore",
                  saved: "Saved holidays",
                  plan: "Plan a trip",
                  preview: "Homepage preview",
                }[panel]
              : panel.title
          }
          description={
            panel === "saved"
              ? "Your shortlist lasts until you refresh or leave this page."
              : panel === "plan"
                ? "Pick a travel style to explore sample itineraries."
                : typeof panel === "string"
                  ? preview
                  : `${panel.place}, ${panel.region} · ${panel.days} days · Sample itinerary`
          }
          onDismiss={() => setPanel(null)}
          onRestore={restore}
        >
          {panel === "menu" && (
            <>
              <nav className="drawer-links" aria-label="Mobile">
                {links}
              </nav>
              <Button className="mt-6 w-full" onClick={() => open("plan")}>
                Plan a trip <ArrowUpRight size={17} />
              </Button>
            </>
          )}
          {panel === "preview" && (
            <p>
              Explore destinations, try the holiday filters and save ideas for
              this visit. No details are sent to FastMyTrip.
            </p>
          )}
          {panel === "plan" && (
            <div className="style-picker">
              {styles.map((style) => {
                const Icon = styleIcons[style];
                return (
                  <button
                    key={style}
                    onClick={() => search({ ...filters, style })}
                  >
                    <Icon size={22} />
                    {style}
                    <ChevronRight size={18} />
                  </button>
                );
              })}
            </div>
          )}
          {panel === "saved" &&
            (saved.length ? (
              <ul className="shortlist">
                {ideas
                  .filter((idea) => saved.includes(idea.place))
                  .map((idea) => (
                    <li key={idea.place}>
                      <button onClick={() => open(idea)}>
                        {idea.title}
                        <ChevronRight size={18} />
                      </button>
                      <button
                        className="icon-control"
                        aria-label={`Remove ${idea.place}`}
                        onClick={() => toggle(idea)}
                      >
                        <X size={18} />
                      </button>
                    </li>
                  ))}
              </ul>
            ) : (
              <>
                <p>
                  Select the heart on a destination or holiday to save it here.
                </p>
                <Button
                  className="mt-6"
                  onClick={() => navigate("destinations")}
                >
                  Browse destinations
                </Button>
              </>
            ))}
          {typeof panel === "object" && (
            <div className="idea-detail">
              <Photo name={panel.cover} detail />
              <p className="font-semibold text-accent">
                {panel.stops.join("  ·  ")}
              </p>
              <p>{panel.notes}</p>
              <p className="text-sm text-muted-foreground">
                Preview only. Dates, prices and booking are unavailable.
              </p>
              <Button
                onClick={() => toggle(panel)}
                aria-pressed={saved.includes(panel.place)}
              >
                <Heart
                  size={18}
                  fill={saved.includes(panel.place) ? "currentColor" : "none"}
                />
                {saved.includes(panel.place)
                  ? "Saved to shortlist"
                  : "Save this holiday"}
              </Button>
            </div>
          )}
        </Dialog>
      )}
    </>
  );
}
