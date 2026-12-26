import "server-only";

const tokenPattern = /^[A-Za-z0-9_-]{16,128}$/;

export type NewsletterOutcome =
  | "subscribed"
  | "already"
  | "unsubscribed"
  | "invalid"
  | "limited"
  | "unavailable";

export type NewsletterReceipt = {
  outcome: NewsletterOutcome;
  token?: string;
};

async function post(path: string, body: object): Promise<NewsletterReceipt> {
  const origin = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
  if (origin !== "http://api:8000" && origin !== "http://127.0.0.1:8000")
    return { outcome: "unavailable" };
  try {
    const response = await fetch(origin + path, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data: unknown = response.ok ? await response.json() : null;
    if (response.status === 429) return { outcome: "limited" };
    if ([400, 404, 413, 415, 422].includes(response.status))
      return { outcome: "invalid" };
    if (
      response.status === 202 &&
      data &&
      typeof data === "object" &&
      "status" in data
    ) {
      const status = (data as { status?: unknown }).status;
      const token = (data as { unsubscribe_token?: unknown }).unsubscribe_token;
      if (
        status === "subscribed" ||
        status === "already" ||
        status === "unsubscribed"
      )
        return typeof token === "string" && tokenPattern.test(token)
          ? { outcome: status, token }
          : { outcome: status };
    }
    return { outcome: "unavailable" };
  } catch {
    return { outcome: "unavailable" };
  }
}

export function sendNewsletter(body: object) {
  return post("/api/v1/newsletter", body);
}

export function sendUnsubscribe(body: object) {
  return post("/api/v1/newsletter/unsubscribe", body);
}
