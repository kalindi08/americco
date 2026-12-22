export type Place = {
  code: string;
  city: string;
  name?: string;
  state?: string | null;
  country: string;
};

// Everyday names people type for a country or city. Keep in step with apps/api/app/flights/airports.py.
const aliases: Record<string, string> = {
  america: "united states",
  bangalore: "bengaluru",
  banaras: "varanasi",
  bombay: "mumbai",
  britain: "united kingdom",
  calcutta: "kolkata",
  calicut: "kozhikode",
  cochin: "kochi",
  madras: "chennai",
  mangalore: "mangaluru",
  mysore: "mysuru",
  pondicherry: "puducherry",
  trivandrum: "thiruvananthapuram",
  turkey: "turkiye",
  uae: "united arab emirates",
  uk: "united kingdom",
  us: "united states",
  usa: "united states",
};

export function fold(text: string) {
  return text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function rank(item: Place, terms: string[]) {
  const [code, city, name, state, country] = [
    item.code,
    item.city,
    item.name ?? "",
    item.state ?? "",
    item.country,
  ].map(fold) as [string, string, string, string, string];
  if (terms.includes(code)) return 0;
  if (terms.some((term) => city.startsWith(term))) return 1;
  if (terms.some((term) => term === state || term === country)) return 2;
  if (
    terms.some((term) =>
      [city, name, state, country].some((text) => text.includes(term)),
    )
  )
    return 3;
  return null;
}

/** Nothing is suggested until something is typed. India comes first within each rank. */
export function matchPlaces<T extends Place>(items: T[], query: string): T[] {
  const term = fold(query);
  if (!term) return [];
  const terms = [term, aliases[term] ?? term];
  return items
    .map((item) => ({ item, score: rank(item, terms) }))
    .filter(
      (entry): entry is { item: T; score: number } => entry.score !== null,
    )
    .sort(
      (a, b) =>
        a.score - b.score ||
        Number(a.item.country !== "India") -
          Number(b.item.country !== "India") ||
        a.item.city.localeCompare(b.item.city) ||
        a.item.code.localeCompare(b.item.code),
    )
    .map(({ item }) => item);
}

export function region({ state, country }: Place) {
  return state && state !== country ? `${state}, ${country}` : country;
}
