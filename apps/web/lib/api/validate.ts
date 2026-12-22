import "server-only";
import { isPhotograph } from "../../features/home/photography";
import type { Photo } from "../../features/catalog/model";

// API responses are checked before rendering; anything unexpected becomes "unavailable".
export type Data = Record<string, unknown>;

export function record(value: unknown): value is Data {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
export function text(value: unknown, max = 200): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}
export function optional(value: unknown, max = 200): value is string | null {
  return value === null || text(value, max);
}
export function count(value: unknown, max: number): value is number {
  return (
    Number.isSafeInteger(value) &&
    (value as number) >= 0 &&
    (value as number) <= max
  );
}
export function texts(
  value: unknown,
  max = 60,
  length = 200,
): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= max &&
    value.every((v) => text(v, length))
  );
}
export function instant(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}
export function maybeInstant(value: unknown): value is string | null {
  return value === null || instant(value);
}

// Internal destination paths only, never an absolute or external URL.
const pathPattern = /^\/destinations(\/[a-z0-9]+(-[a-z0-9]+)*){1,3}$/;
export function sitePath(value: unknown): value is string {
  return (
    typeof value === "string" && value.length <= 220 && pathPattern.test(value)
  );
}

// Unknown photo keys are dropped, so only bundled, reviewed files are ever shown.
export function photo(value: unknown): Photo | null {
  if (!record(value) || !text(value.key, 64) || !text(value.alt)) return null;
  return isPhotograph(value.key) ? { key: value.key, alt: value.alt } : null;
}

// Every item must pass, otherwise the whole list is treated as unavailable.
export function all<T>(
  value: unknown,
  item: (v: unknown) => T | null,
  max: number,
) {
  if (!Array.isArray(value) || value.length > max) return null;
  const items = value.map(item);
  return items.some((entry) => entry === null) ? null : (items as T[]);
}
