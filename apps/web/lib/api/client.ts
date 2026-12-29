import "server-only";
import type { paths } from "@americco/contracts";

type ResponseData = { status: number; data: unknown };
type Target = {
  slug?: string;
  params?: Record<string, string>;
  query?: URLSearchParams;
};

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// The API rate-limits by peer, and every page view comes from this server. Public catalogue
// reads change only on import or publish, so production keeps successful ones for a minute.
const cachedReads = [
  "/api/v1/packages",
  "/api/v1/destinations",
  "/api/v1/offices",
  "/api/v1/affiliations",
];
const cacheMs = 60_000;
const cacheLimit = 500;
const memory = new Map<string, { expires: number; data: unknown }>();

const inFlight = new Map<string, Promise<ResponseData>>();

export function clearApiCache() {
  memory.clear();
  inFlight.clear();
}

// Server-only: callers supply a fixed OpenAPI path, never a URL from a visitor.
// Every path parameter must be a validated slug and the query is built from known keys.
export async function localApi(
  path: keyof paths,
  body?: string,
  { slug, params = {}, query }: Target = {},
): Promise<ResponseData> {
  const origin = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
  if (origin !== "http://api:8000" && origin !== "http://127.0.0.1:8000")
    return { status: 503, data: null };
  const values = slug === undefined ? params : { ...params, slug };
  const names = [...path.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? "");
  if (
    names.length !== Object.keys(values).length ||
    names.some((name) => {
      const value = values[name];
      return !value || value.length > 64 || !slugPattern.test(value);
    })
  )
    return { status: 404, data: null };
  const search = query?.size ? `?${query}` : "";
  const target =
    path.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? "") +
    search;
  const cached =
    process.env.NODE_ENV === "production" &&
    body === undefined &&
    cachedReads.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`),
    );
  const hit = cached ? memory.get(target) : undefined;
  if (hit && hit.expires > Date.now())
    return { status: 200, data: structuredClone(hit.data) };
  if (!cached) return request(origin + target, body);
  const pending = inFlight.get(target);
  if (pending) return structuredClone(await pending);

  // Metadata and page rendering can request the same public record concurrently.
  const read = request(origin + target);
  inFlight.set(target, read);
  try {
    const result = await read;
    // A publish may have invalidated this request before it completed.
    if (result.status === 200 && inFlight.get(target) === read) {
      memory.delete(target);
      if (memory.size >= cacheLimit)
        memory.delete(memory.keys().next().value ?? "");
      memory.set(target, {
        expires: Date.now() + cacheMs,
        data: structuredClone(result.data),
      });
    }
    return result;
  } finally {
    if (inFlight.get(target) === read) inFlight.delete(target);
  }
}

async function request(url: string, body?: string): Promise<ResponseData> {
  const signal = AbortSignal.timeout(3000);
  try {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal,
      ...(body === undefined
        ? {}
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
          }),
    });
    const data: unknown = response.ok ? await response.json() : null;
    return { status: response.status, data };
  } catch {
    return { status: signal.aborted ? 408 : 503, data: null };
  }
}
