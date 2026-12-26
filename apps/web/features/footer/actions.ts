"use server";

import { sendNewsletter, sendUnsubscribe } from "@/lib/api/newsletter";

const emailPattern = /^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$/;
const tokenPattern = /^[A-Za-z0-9_-]{16,128}$/;

export async function subscribeNewsletter(
  email: string,
  consent: boolean,
  elapsedMs: number,
  website: string,
) {
  if (
    typeof email !== "string" ||
    typeof consent !== "boolean" ||
    typeof elapsedMs !== "number" ||
    typeof website !== "string"
  )
    return { outcome: "invalid" as const };
  const trimmed = email.trim();
  if (!consent || !emailPattern.test(trimmed) || trimmed.length > 254)
    return { outcome: "invalid" as const };
  return sendNewsletter({
    email: trimmed,
    consent: true,
    elapsed_ms: Math.max(0, Math.min(Math.round(elapsedMs), 86_400_000)),
    website: website.slice(0, 200),
  });
}

export async function unsubscribeNewsletter(token: string) {
  if (typeof token !== "string" || !tokenPattern.test(token.trim()))
    return { outcome: "invalid" as const };
  return sendUnsubscribe({ token: token.trim() });
}
