import "server-only";
import type { paths } from "@americco/contracts";

type ResponseData = { status: number; data: unknown };
type Target = { slug?: string; query?: URLSearchParams };

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Server-only: callers supply a fixed OpenAPI path, never a URL from a visitor.
// A path parameter must be a validated slug and the query is built from known keys.
export async function localApi(
  path: keyof paths,
  body?: string,
  { slug, query }: Target = {},
): Promise<ResponseData> {
  const origin = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
  if (origin !== "http://api:8000" && origin !== "http://127.0.0.1:8000")
    return { status: 503, data: null };
  const templated = path.includes("{slug}");
  if (
    templated !== (slug !== undefined) ||
    (slug !== undefined && (slug.length > 64 || !slugPattern.test(slug)))
  )
    return { status: 404, data: null };
  const search = query?.size ? `?${query}` : "";
  const target = (slug ? path.replace("{slug}", slug) : path) + search;
  const signal = AbortSignal.timeout(3000);
  try {
    const response = await fetch(origin + target, {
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
    return {
      status: response.status,
      data: response.ok ? await response.json() : null,
    };
  } catch {
    return { status: signal.aborted ? 408 : 503, data: null };
  }
}
