import {
  visitsCountry,
  lengthDays,
  pageSize,
  type Filters,
  type PackageSummary,
  type Page,
} from "./model";

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function selectLocalPackages(
  all: PackageSummary[],
  filters: Filters,
  limit = pageSize,
): Page<PackageSummary> {
  const [min, max] = filters.length ? lengthDays[filters.length] : [1, null];
  const query = normalize(filters.q?.trim() ?? "");
  const items = all.filter((item) => {
    if (filters.country && !visitsCountry(item, filters.country)) return false;
    if (filters.featured && !item.featured) return false;
    if (filters.category && !item.categories.includes(filters.category))
      return false;
    if (filters.style && item.style !== filters.style) return false;
    if (item.duration_days < min || (max && item.duration_days > max))
      return false;
    const amount = item.groupTour
      ? item.groupTour.adultINR * 100
      : item.price?.amount_minor;
    // Market comparisons in different currencies cannot be used as sale prices.
    if (filters.minPrice && (amount === undefined || amount < filters.minPrice))
      return false;
    if (filters.maxPrice && (amount === undefined || amount > filters.maxPrice))
      return false;
    return (
      !query ||
      normalize(
        [
          item.title,
          item.destination.name,
          item.destination.country,
          ...item.stops,
          ...(item.interests ?? []),
        ].join(" "),
      ).includes(query)
    );
  });
  if (filters.sort === "title")
    items.sort((a, b) => a.title.localeCompare(b.title, "en"));
  if (filters.sort === "duration")
    items.sort((a, b) => a.duration_days - b.duration_days);
  const offset = (filters.page - 1) * pageSize;
  return {
    items: items.slice(offset, offset + limit),
    total: items.length,
    offset,
    limit,
    priced: false,
  };
}
