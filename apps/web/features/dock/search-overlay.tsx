"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { isPhotograph, Photo } from "@/features/home/photography";
import { searchTravel } from "./actions";
import {
  clearRecent,
  cleanQuery,
  groupHits,
  readRecent,
  writeRecent,
  type RecentSearch,
  type SearchHit,
} from "./search-model";

type Catalog = {
  featured: SearchHit[];
  categories: { slug: string; name: string; href: string }[];
  experiences?: { slug: string; name: string; href: string }[];
};

const cache = new Map<string, SearchHit[]>();
let recentSnapshot: RecentSearch[] = [];
let recentRaw = "";

function recentStore() {
  const raw = window.localStorage.getItem("ah-dock-searches") ?? "";
  if (raw !== recentRaw) {
    recentRaw = raw;
    recentSnapshot = readRecent(window.localStorage);
  }
  return recentSnapshot;
}

export function SearchOverlay({
  catalog,
  onNavigate,
}: {
  catalog: Catalog;
  onNavigate: () => void;
}) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [state, setState] = useState<
    "idle" | "loading" | "ok" | "empty" | "invalid" | "unavailable"
  >("idle");
  const [active, setActive] = useState(0);
  const [recentTick, setRecentTick] = useState(0);
  const recent = useSyncExternalStore(
    () => () => undefined,
    () => {
      void recentTick;
      return recentStore();
    },
    () => [] as RecentSearch[],
  );
  const seq = useRef(0);
  const q = cleanQuery(query);
  const searching = q.length >= 2;

  useEffect(() => {
    input.current?.focus();
  }, []);

  useEffect(() => {
    if (!searching) return;
    const current = ++seq.current;
    const timer = window.setTimeout(() => {
      const cached = cache.get(q.toLowerCase());
      if (cached) {
        setHits(cached);
        setState(cached.length ? "ok" : "empty");
        setActive(0);
        return;
      }
      setState("loading");
      void searchTravel(q)
        .then((result) => {
          if (current !== seq.current) return;
          if (result.state === "unavailable" || result.state === "invalid") {
            setHits([]);
            setState(result.state);
            return;
          }
          cache.set(q.toLowerCase(), result.hits);
          setHits(result.hits);
          setState(result.state);
          setActive(0);
        })
        .catch(() => {
          if (current !== seq.current) return;
          setHits([]);
          setState("unavailable");
        });
    }, 240);
    return () => window.clearTimeout(timer);
  }, [q, searching]);

  const sections = useMemo(() => groupHits(hits), [hits]);
  const flat = hits;

  function remember(hit: { q: string; href: string; title: string }) {
    writeRecent(window.localStorage, hit);
    setRecentTick((value) => value + 1);
    onNavigate();
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(flat.length - 1, value + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    } else if (event.key === "Enter" && flat[active]) {
      event.preventDefault();
      remember({
        q: cleanQuery(query),
        href: flat[active].href,
        title: flat[active].title,
      });
      window.location.assign(flat[active].href);
    }
  }

  return (
    <div className="dock-search">
      <label className="dock-search-field" htmlFor="dock-search-q">
        <Search size={18} aria-hidden="true" />
        <input
          ref={input}
          id="dock-search-q"
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            flat[active] ? `${listId}-${flat[active].id}` : undefined
          }
          autoComplete="off"
          maxLength={80}
          placeholder="Search destinations and holidays"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKey}
        />
        {query ? (
          <button
            type="button"
            className="icon-control"
            aria-label="Clear search"
            onClick={() => setQuery("")}
          >
            <X size={16} />
          </button>
        ) : null}
      </label>
      <p className="dock-search-hint">
        Ctrl + K or Cmd + K opens this search. Arrow keys move through results.
      </p>
      {searching && state === "loading" ? (
        <div className="dock-search-skel" role="status" aria-label="Searching">
          <span />
          <span />
          <span />
        </div>
      ) : null}
      {searching && state === "unavailable" ? (
        <p role="status">Search is unavailable right now. Try again later.</p>
      ) : null}
      {searching && state === "empty" ? (
        <p role="status">No published trips or places match that search.</p>
      ) : null}
      {searching && state === "ok" ? (
        <div id={listId} role="listbox" aria-label="Search results">
          {sections.map((section) => (
            <section key={section.group}>
              <h3>{section.group}</h3>
              <ul>
                {section.items.map((hit) => {
                  const index = flat.findIndex((item) => item.id === hit.id);
                  return (
                    <li key={hit.id}>
                      <Link
                        id={`${listId}-${hit.id}`}
                        href={hit.href}
                        prefetch={false}
                        role="option"
                        aria-selected={index === active}
                        className={index === active ? "is-active" : undefined}
                        onMouseEnter={() => setActive(index)}
                        onClick={() =>
                          remember({
                            q: cleanQuery(query),
                            href: hit.href,
                            title: hit.title,
                          })
                        }
                      >
                        {hit.photo && isPhotograph(hit.photo.key) ? (
                          <Photo
                            name={hit.photo.key}
                            lazy
                            decorative
                            sizes="48px"
                          />
                        ) : (
                          <span
                            className="dock-search-mark"
                            aria-hidden="true"
                          />
                        )}
                        <span>
                          <b>{hit.title}</b>
                          <small>{hit.detail}</small>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : null}
      {!searching ? (
        <>
          {recent.length ? (
            <section>
              <div className="dock-search-recent">
                <h3>Recent searches</h3>
                <button
                  type="button"
                  className="text-action"
                  onClick={() => {
                    clearRecent(window.localStorage);
                    setRecentTick((value) => value + 1);
                  }}
                >
                  Clear history
                </button>
              </div>
              <ul className="dock-search-chips">
                {recent.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={() => remember(item)}
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {catalog.featured.length ? (
            <section>
              <h3>Popular destinations</h3>
              <ul className="dock-search-popular">
                {catalog.featured.slice(0, 6).map((hit) => (
                  <li key={hit.id}>
                    <Link href={hit.href} prefetch={false} onClick={onNavigate}>
                      {hit.photo && isPhotograph(hit.photo.key) ? (
                        <Photo
                          name={hit.photo.key}
                          lazy
                          decorative
                          sizes="72px"
                        />
                      ) : null}
                      <span>{hit.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {catalog.experiences?.length ? (
            <section>
              <h3>Experiences</h3>
              <ul className="dock-search-chips">
                {catalog.experiences.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={onNavigate}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {catalog.categories.length ? (
            <section>
              <h3>Travel interests</h3>
              <ul className="dock-search-chips">
                {catalog.categories.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={onNavigate}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
