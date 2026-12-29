"use client";

import { TripDialog } from "../plan/trip-dialog";
import { PlanAction } from "../plan/plan-action";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronRight, Heart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EnquiryAvailability } from "../enquiry/availability";
import { HomeLink } from "./home-link";
import { Spotlight } from "./spotlight";
import { Photo } from "./photography";
import { Finder, type PlannerPlace } from "./finder";
import { FlightFinder } from "./flight-finder";
import { StayFinder } from "./stay-finder";
import { BusFinder } from "./bus-finder";
import { SearchPanel, type Tab } from "./search-panel";
import { Cards } from "./cards";
import { Deck } from "./deck";
import { PromoMarquees } from "./promo-marquees";
import type { FeaturedCountry } from "../destinations/model";
import { PackageCollectionCarousel } from "../catalog/package-collection-carousel";
import {
  referenceAmount,
  type PackageSummary,
  type Style,
} from "../catalog/model";
import {
  filters,
  ideas,
  itineraries,
  matches,
  type Idea,
  type Filters,
} from "./ideas";

const navigation = [
  ["Home", "#home"],
  ["Destinations", "/destinations"],
  ["Holiday packages", "/holidays"],
  ["Travel guide", "#guide"],
] as const;
type Panel = "menu" | "saved" | "plan" | Idea;
const skipTargets: Record<Tab, string> = {
  flights: "#flight-search",
  hotels: "#stay-search",
  holidays: "#finder",
  buses: "#bus-search",
};
const preview =
  "Design preview. All itineraries are examples. Booking and payment are disabled.";

function focusSection(id: string) {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: "start" });
}

export function Explorer({
  brand,
  planStyles,
  today,
  enquiries,
  details,
  featuredCountries = [],
  israelPackages = [],
  holidayCountries,
  plannerPlaces,
  samplePackages = [],
  collections,
}: {
  brand: ReactNode;
  planStyles: ReactNode;
  today: string;
  enquiries: boolean;
  details: boolean;
  featuredCountries?: FeaturedCountry[];
  israelPackages?: PackageSummary[];
  holidayCountries?: Record<string, string>;
  plannerPlaces?: PlannerPlace[];
  samplePackages?: PackageSummary[];
  collections?: ReactNode;
}) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [featured, setFeatured] = useState<Idea | FeaturedCountry | null>(null);
  const [tab, setTab] = useState<Tab>("flights");
  const [draft, setDraft] = useState(filters);
  const [selection, setSelection] = useState<Filters | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const destination = useRef<string | null>(null);
  const results = selection
    ? itineraries.filter((idea) => matches(idea, selection))
    : itineraries;

  function toggle(idea: Idea) {
    setSaved((previous) =>
      previous.includes(idea.place)
        ? previous.filter((place) => place !== idea.place)
        : [...previous, idea.place],
    );
  }
  function previewDestination(
    place: Idea | FeaturedCountry,
    source: HTMLButtonElement,
  ) {
    trigger.current = source;
    setFeatured(place);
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
    const country = holidayCountries?.[value.place];
    if (
      holidayCountries &&
      (!value.place || country || value.place === "Jerusalem")
    ) {
      const query = new URLSearchParams();
      const city = value.place === "Jerusalem";
      if (city && !value.length && !value.style) {
        window.location.assign("/destinations/israel/jerusalem");
        return;
      }
      if (city) query.set("q", value.place);
      else if (country) query.set("country", country);
      if (value.style) query.set("style", value.style.toLowerCase());
      if (value.length)
        query.set(
          "length",
          value.length === "1–4 days"
            ? "1-4"
            : value.length === "5–7 days"
              ? "5-7"
              : "8-plus",
        );
      const path = city ? "/packages/israel" : "/holidays";
      window.location.assign(query.size ? path + "?" + query : path);
      return;
    }
    setSelection(value);
    setDraft(value);
    navigate("holidays");
  }

  const links = navigation.map(([name, href]) => (
    <a
      key={href}
      href={href}
      onClick={(event) => {
        if (panel === "menu" && href.startsWith("#")) {
          event.preventDefault();
          navigate(href.slice(1));
        }
      }}
    >
      {name}
    </a>
  ));
  const comparison =
    panel && typeof panel !== "string"
      ? samplePackages.find((item) => item.slug === panel.slug)?.indication
      : undefined;
  const packages = results.map((idea): PackageSummary => {
    const photo = { key: idea.cover, alt: idea.place };
    return (
      samplePackages.find((p) => p.slug === idea.slug) ?? {
        slug: idea.slug,
        title: idea.title,
        destination: {
          name: idea.place,
          country: idea.placeSlug.includes("/") ? idea.region : idea.place,
          path: "/destinations/" + idea.placeSlug,
        },
        duration_days: idea.days,
        style: idea.style.toLowerCase() as Style,
        stops: idea.stops,
        photo,
        photos: [photo],
        inclusions: [],
        price: null,
        source: "sample",
        categories: [],
        featured: false,
      }
    );
  });
  return (
    <EnquiryAvailability value={enquiries}>
      <a className="skip-link" href={skipTargets[tab]}>
        Skip to trip search
      </a>
      <header className="site-header">
        <div className="container-page header-inner">
          <div className="brand-group">
            <HomeLink>{brand}</HomeLink>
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
              <Heart size={18} fill={saved.length ? "currentColor" : "none"} />
              <span>Saved</span>
              {saved.length > 0 && <b>{saved.length}</b>}
            </button>
            <PlanAction className="plan-action" onClick={() => open("plan")} />
            <button
              className="icon-control open-menu"
              type="button"
              aria-label="Open menu"
              onClick={() => open("menu")}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>
      <main>
        <Spotlight>
          <SearchPanel
            tab={tab}
            select={setTab}
            panels={{
              flights: (
                <FlightFinder
                  today={today}
                  explore={(place) => {
                    setTab("holidays");
                    search({ ...filters, place });
                  }}
                />
              ),
              hotels: <StayFinder today={today} />,
              holidays: (
                <Finder
                  places={plannerPlaces}
                  today={today}
                  value={draft}
                  change={setDraft}
                  search={() => search(draft)}
                />
              ),
              buses: <BusFinder today={today} />,
            }}
          />
        </Spotlight>
        <PromoMarquees packages={israelPackages} />
        <section className="destinations-band" aria-labelledby="destinations">
          <div className="container-page">
            <div className="section-heading">
              <div>
                <h2 id="destinations" tabIndex={-1}>
                  Featured destinations
                </h2>
                <p>
                  {featuredCountries.length
                    ? "Sample journeys and pictured countries"
                    : "Six sample journeys, from island coves to alpine valleys"}
                </p>
              </div>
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
              {expanded ? (
                <Cards
                  places
                  list={ideas}
                  saved={saved}
                  toggle={toggle}
                  open={previewDestination}
                />
              ) : (
                <>
                  <Deck
                    saved={saved}
                    toggle={toggle}
                    countries={featuredCountries}
                    previewOpen={featured !== null}
                    onPreview={previewDestination}
                  />
                  {featuredCountries.some((place) => place.review) && (
                    <p className="featured-note">
                      Destination pages are drafts for review. Facts have not
                      been checked by an editor yet.
                    </p>
                  )}
                </>
              )}
              {expanded && featuredCountries.length > 0 && (
                <div className="featured-countries">
                  <h3>More countries</h3>
                  <ul className="destination-grid">
                    {featuredCountries.map((place) => (
                      <li key={place.path} className="trip-card">
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={(event) =>
                            previewDestination(place, event.currentTarget)
                          }
                          className="card-action"
                          aria-label={place.name}
                        >
                          <span className="card-photo">
                            <Photo name={place.photo} lazy />
                          </span>
                          <span className="place-title">
                            {place.name}
                            <ArrowRight size={18} aria-hidden="true" />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {featuredCountries.some((place) => place.review) && (
                    <p className="featured-note">
                      Destination pages are drafts for review. Facts have not
                      been checked by an editor yet.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
        {collections}
        <section
          className="collection-band collection-india holidays"
          aria-labelledby="holidays"
        >
          <div className="container-page collection-inner">
            <div className="section-heading collection-heading">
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
                  Reset <X size={18} />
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
              <PackageCollectionCarousel
                label="Holiday packages"
                list={packages}
                controls="plain"
                sampleActions={(_, index) => {
                  const idea = results[index]!;
                  return {
                    open: () => open(idea),
                    toggle: () => toggle(idea),
                    saved: saved.includes(idea.place),
                  };
                }}
              />
            ) : (
              <div className="no-results">
                <h3>No sample holidays match these filters</h3>
                <Button variant="outline" onClick={() => search(filters)}>
                  Show all holidays
                </Button>
              </div>
            )}
            {selection && (
              <button
                className="text-action mt-4"
                onClick={() => {
                  setTab("holidays");
                  requestAnimationFrame(() => {
                    const field =
                      document.querySelector<HTMLElement>("#finder select");
                    field?.scrollIntoView({ block: "center" });
                    field?.focus({ preventScroll: true });
                  });
                }}
              >
                Edit search
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </section>
      </main>
      {featured && (
        <Dialog
          title={"place" in featured ? featured.place : featured.name}
          description={"place" in featured ? featured.region : featured.context}
          onDismiss={() => setFeatured(null)}
          onRestore={() => trigger.current?.focus({ preventScroll: true })}
        >
          <div className="featured-preview">
            <Photo
              name={featured.photo}
              sizes="(max-width: 539px) 96vw, 190px"
              decorative
            />
            <p>{"place" in featured ? featured.notes : featured.summary}</p>
            {"review" in featured && featured.review && (
              <p className="text-xs text-muted-foreground">
                Draft destination guide
              </p>
            )}
            <Button asChild>
              <Link
                href={
                  "placeSlug" in featured
                    ? `/destinations/${featured.placeSlug}`
                    : featured.path
                }
                prefetch={false}
              >
                View destination <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Dialog>
      )}
      <TripDialog
        open={panel === "plan"}
        onDismiss={() => setPanel(null)}
        onRestore={restore}
        styles={planStyles}
      />
      {panel && panel !== "plan" && (
        <Dialog
          key={typeof panel === "string" ? panel : panel.place}
          drawer={panel === "menu"}
          title={
            typeof panel === "string"
              ? {
                  menu: "Explore",
                  saved: "Saved holidays",
                }[panel]
              : panel.title
          }
          description={
            panel === "saved"
              ? "Your shortlist lasts until you refresh or leave this page."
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
              <PlanAction
                className="mt-6 w-full"
                onClick={() => open("plan")}
              />
            </>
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
              <p className="font-medium text-accent">
                {panel.stops.join("  ·  ")}
              </p>
              <p>{panel.notes}</p>
              <p className="text-sm text-muted-foreground">
                {comparison
                  ? "Indicative · " +
                    referenceAmount(comparison) +
                    " for a comparable trip."
                  : "Preview only. Dates, prices and booking are unavailable."}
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
              {details && (
                <div className="idea-links">
                  <a className="text-action" href={`/holidays/${panel.slug}`}>
                    View full itinerary
                    <ArrowRight size={18} />
                  </a>
                  <a
                    className="text-action"
                    href={`/destinations/${panel.placeSlug}`}
                  >
                    About {panel.place}
                  </a>
                </div>
              )}
            </div>
          )}
        </Dialog>
      )}
    </EnquiryAvailability>
  );
}
