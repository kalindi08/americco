export type SearchHit = {
  id: string;
  group:
    "Countries" | "Cities" | "Attractions" | "Holiday packages" | "Experiences";
  title: string;
  detail: string;
  href: string;
  photo: { key: string; alt: string } | null;
};

export type RecentSearch = {
  q: string;
  href: string;
  title: string;
};

export const recentKey = "ah-dock-searches";
export const recentLimit = 6;

export function cleanQuery(value: string) {
  return value.replace(/\s+/g, " ").trim().slice(0, 80);
}

export function groupHits(hits: SearchHit[]) {
  const order: SearchHit["group"][] = [
    "Countries",
    "Cities",
    "Attractions",
    "Holiday packages",
    "Experiences",
  ];
  return order
    .map((group) => ({
      group,
      items: hits.filter((hit) => hit.group === group),
    }))
    .filter((section) => section.items.length > 0);
}

export function readRecent(storage: Pick<Storage, "getItem"> | null) {
  if (!storage) return [] as RecentSearch[];
  try {
    const raw = storage.getItem(recentKey);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentSearch =>
          !!item &&
          typeof item === "object" &&
          typeof (item as RecentSearch).q === "string" &&
          typeof (item as RecentSearch).href === "string" &&
          typeof (item as RecentSearch).title === "string" &&
          (item as RecentSearch).href.startsWith("/"),
      )
      .slice(0, recentLimit);
  } catch {
    return [];
  }
}

export function writeRecent(
  storage: Pick<Storage, "setItem" | "getItem"> | null,
  next: RecentSearch,
) {
  if (!storage || !next.href.startsWith("/")) return readRecent(storage);
  const kept = readRecent(storage).filter(
    (item) => item.href !== next.href && item.q !== next.q,
  );
  const items = [next, ...kept].slice(0, recentLimit);
  storage.setItem(recentKey, JSON.stringify(items));
  return items;
}

export function clearRecent(storage: Pick<Storage, "removeItem"> | null) {
  storage?.removeItem(recentKey);
}
