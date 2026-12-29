import type { ItineraryDay, Photo } from "./model";
import type { Photograph } from "../home/photography";

const landmarks: [RegExp, Photograph][] = [
  [/\bbetaab\b/i, "betaab"],
  [/\baru (valley|meadow)/i, "aru"],
  [/\bgulmarg\b/i, "gulmarg"],
  [/\bpahalgam|lidder\b/i, "pahalgam"],
  [/\b(nishat bagh|srinagar gardens|mughal gardens)\b/i, "nishat"],
  [/\b(srinagar|dal lake)\b/i, "india-kashmir"],
  [/\bjerusalem\b/i, "israel-jerusalem"],
  [/\btel aviv\b/i, "israel-tel-aviv"],
  [/\bamritsar\b/i, "india-amritsar"],
  [/\bjaipur\b/i, "jaipur"],
  [/\bagra\b/i, "india-agra"],
  [/\bdelhi\b/i, "india-delhi"],
  [/\bmumbai\b/i, "india-mumbai"],
];
const tokens = (text: string) =>
  text
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter(
      (word) =>
        word.length > 3 &&
        ![
          "from",
          "your",
          "with",
          "city",
          "view",
          "over",
          "into",
          "near",
        ].includes(word),
    );
export function dayPhotos(days: ItineraryDay[], photos: Photo[]) {
  const used = new Set<string>();
  return days.map((day, index) => {
    if (day.photo !== undefined) return day.photo ?? undefined;
    const title = [day.title, day.location, ...(day.activities ?? [])].join(
      " ",
    );
    const words = new Set(tokens(title));
    const ranked = photos
      .map(({ key, alt }) => ({
        key,
        score: [...new Set(tokens(alt + " " + key))].filter((word) =>
          words.has(word),
        ).length,
      }))
      .sort((a, b) => b.score - a.score);
    const match = landmarks.find(([pattern]) => pattern.test(title))?.[1];
    const local = landmarks.find(
      ([pattern]) => day.location && pattern.test(day.location),
    )?.[1];
    const key =
      (/\btaj mahal\b/i.test(day.title)
        ? photos.find((p) => /taj mahal/i.test(p.alt))?.key
        : undefined) ??
      local ??
      ranked.find((p) => p.score > 1 && !used.has(p.key))?.key ??
      match ??
      ranked.find((p) => p.score && !used.has(p.key))?.key ??
      ranked.find((p) => !used.has(p.key))?.key ??
      (photos.length ? photos[index % photos.length]?.key : undefined);
    if (key) used.add(key);
    return key;
  });
}
