const slugIso = {
  india: "IN",
  "united-states": "US",
  "united-kingdom": "GB",
  singapore: "SG",
  kenya: "KE",
} as const;

export function flagIsoFromSlug(slug: string) {
  return slugIso[slug as keyof typeof slugIso] ?? "";
}

export function isFlagIso(value: string) {
  return Object.values(slugIso).includes(
    value.toUpperCase() as (typeof slugIso)[keyof typeof slugIso],
  );
}
