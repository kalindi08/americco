import { isSlug } from "./model";

const key = "ah-package-wishlist";
const eventName = "ah-package-wishlist";

function parse(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || value.length > 48) return [];
    return [...new Set(value.filter(isSlug))];
  } catch {
    return [];
  }
}

function storage() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function readWishlist(): string[] {
  try {
    return parse(storage()?.getItem(key) ?? null);
  } catch {
    return [];
  }
}

export function writeWishlist(slugs: string[]) {
  const next = [...new Set(slugs.filter(isSlug))].slice(0, 48);
  try {
    storage()?.setItem(key, JSON.stringify(next));
  } catch {
    /* Private mode can refuse storage; the in-memory event still updates this page. */
  }
  globalThis.dispatchEvent?.(new CustomEvent(eventName, { detail: next }));
  return next;
}

export function toggleWishlist(slug: string) {
  const current = readWishlist();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  return writeWishlist(next);
}

export function subscribeWishlist(listener: (slugs: string[]) => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) listener(parse(event.newValue));
  };
  const onCustom = (event: Event) => {
    const detail = (event as CustomEvent<string[]>).detail;
    listener(Array.isArray(detail) ? detail.filter(isSlug) : readWishlist());
  };
  globalThis.addEventListener("storage", onStorage);
  globalThis.addEventListener(eventName, onCustom);
  return () => {
    globalThis.removeEventListener("storage", onStorage);
    globalThis.removeEventListener(eventName, onCustom);
  };
}
