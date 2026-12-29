// Older browsers don't expose the same-origin history list. In that case
// remember only an opaque ID and whether we saw this entry created in-app.
type Entry = Pick<NavigationHistoryEntry, "index" | "key" | "url">;
type BrowserNavigation = {
  currentEntry: Entry | null;
  entries(): Entry[];
};

function navigation() {
  return (window as Window & { navigation?: BrowserNavigation }).navigation;
}

export function hasInternalPrevious(
  entries: Entry[],
  current: Entry,
  origin: string,
) {
  const previous = entries.find((entry) => entry.index === current.index - 1);
  if (!previous?.url) return false;
  try {
    return new URL(previous.url).origin === origin;
  } catch {
    return false;
  }
}

export function canUseHistory() {
  const nav = navigation();
  if (nav?.currentEntry)
    return hasInternalPrevious(
      nav.entries(),
      nav.currentEntry,
      location.origin,
    );
  return history.length > 1 && history.state?.americco?.internal === true;
}

export function entryKey(inAppTransition: boolean): string {
  const key = navigation()?.currentEntry?.key;
  if (key) return key;
  const state = history.state;
  if (state?.americco?.key) return state.americco.key;
  const id = Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-");
  history.replaceState(
    { ...state, americco: { key: id, internal: inAppTransition } },
    "",
    location.href,
  );
  return id;
}

export function fallbackHref(pathname: string) {
  const [section, slug, child] = pathname.split("/").filter(Boolean);
  if (!slug) return "/";
  switch (section) {
    case "packages":
    case "holidays":
      return "/holidays";
    case "destinations":
      return child &&
        /^[a-z0-9-]+$/.test(slug) &&
        !["regions", "continents"].includes(slug)
        ? `/destinations/${slug}`
        : "/destinations";
    case "experiences":
    case "our-offices":
      return `/${section}`;
    default:
      return "/";
  }
}

export function showInteriorBack(pathname: string) {
  return pathname !== "/" && !/^\/(admin|staff)(\/|$)/.test(pathname);
}
