export function officeSlug(path: string | null) {
  if (!path?.startsWith("/destinations/")) return null;
  const slug = path.slice("/destinations/".length);
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? slug : null;
}
