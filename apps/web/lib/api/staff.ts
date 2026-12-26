import "server-only";
import { cookies } from "next/headers";

const origin = () => process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
const allowed = new Set(["http://api:8000", "http://127.0.0.1:8000"]);

export type StaffCookie = {
  name: string;
  value: string;
  maxAge?: number;
};

export type StaffResponse = {
  status: number;
  data: unknown;
  cookies: StaffCookie[];
};

function parseCookies(header: string | null): StaffCookie[] {
  if (!header) return [];
  return header.split(/,(?=[^;]+?=)/).flatMap((part) => {
    const [pair, ...attrs] = part.split(";");
    if (!pair) return [];
    const eq = pair.indexOf("=");
    if (eq < 1) return [];
    const name = pair.slice(0, eq).trim();
    const value = pair.slice(eq + 1).trim();
    const max = attrs
      .map((item) => item.trim())
      .find((item) => item.toLowerCase().startsWith("max-age="));
    const maxAge = max ? Number(max.slice(8)) : undefined;
    return [
      { name, value, maxAge: Number.isFinite(maxAge) ? maxAge : undefined },
    ];
  });
}

export async function staffApi(
  path: string,
  {
    method = "GET",
    body,
    csrf = false,
  }: { method?: "GET" | "POST" | "PATCH"; body?: unknown; csrf?: boolean } = {},
): Promise<StaffResponse> {
  const base = origin();
  if (!allowed.has(base) || !path.startsWith("/api/v1/"))
    return { status: 503, data: null, cookies: [] };
  const jar = await cookies();
  const cookie = ["ah_staff", "ah_staff_pending", "ah_csrf"]
    .map((name) => {
      const value = jar.get(name)?.value;
      return value ? `${name}=${value}` : "";
    })
    .filter(Boolean)
    .join("; ");
  const headers: Record<string, string> = {};
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (csrf) {
    const token = jar.get("ah_csrf")?.value;
    if (token) headers["X-CSRF-Token"] = token;
  }
  try {
    const response = await fetch(base + path, {
      method,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data: unknown =
      response.status === 204
        ? null
        : response.headers.get("content-type")?.includes("json")
          ? await response.json()
          : null;
    const setCookie = response.headers.getSetCookie?.() ?? [];
    return {
      status: response.status,
      data,
      cookies: setCookie.flatMap((item) => parseCookies(item)),
    };
  } catch {
    return { status: 503, data: null, cookies: [] };
  }
}

export async function applyStaffCookies(issued: StaffCookie[]) {
  const jar = await cookies();
  const secure = process.env.APP_ENV === "production";
  for (const cookie of issued) {
    if (!["ah_staff", "ah_staff_pending", "ah_csrf"].includes(cookie.name))
      continue;
    if (!cookie.value) {
      jar.delete(cookie.name);
      continue;
    }
    jar.set(cookie.name, cookie.value, {
      httpOnly: true,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: cookie.maxAge,
    });
  }
}
