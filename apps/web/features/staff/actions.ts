"use server";

import { redirect } from "next/navigation";
import { applyStaffCookies, staffApi } from "@/lib/api/staff";

export type StaffOutcome =
  "invalid" | "limited" | "unavailable" | "mfa" | "enroll";

export async function loginStaff(
  email: string,
  password: string,
): Promise<StaffOutcome> {
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.length > 254 ||
    password.length < 12 ||
    password.length > 128
  )
    return "invalid";
  const result = await staffApi("/api/v1/auth/login", {
    method: "POST",
    body: { email: email.trim().toLowerCase(), password },
  });
  if (result.status === 429) return "limited";
  if (result.status === 401 || result.status === 422) return "invalid";
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return "unavailable";
  await applyStaffCookies(result.cookies);
  const status = (result.data as { status?: unknown }).status;
  return status === "enroll" ? "enroll" : "mfa";
}

export async function enrollStaff(): Promise<
  { secret: string; otpauth: string } | StaffOutcome
> {
  const result = await staffApi("/api/v1/auth/mfa/enroll", {
    method: "POST",
    body: {},
    csrf: true,
  });
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return result.status === 429 ? "limited" : "unavailable";
  const secret = (result.data as { secret?: unknown }).secret;
  const otpauth = (result.data as { otpauth?: unknown }).otpauth;
  if (typeof secret !== "string" || typeof otpauth !== "string")
    return "unavailable";
  return { secret, otpauth };
}

export async function confirmStaffMfa(
  code: string,
): Promise<StaffOutcome | "ready"> {
  if (typeof code !== "string" || !/^[0-9]{6}$/.test(code)) return "invalid";
  const result = await staffApi("/api/v1/auth/mfa", {
    method: "POST",
    body: { code },
    csrf: true,
  });
  if (result.status === 429) return "limited";
  if (result.status === 401 || result.status === 422) return "invalid";
  if (result.status !== 200) return "unavailable";
  await applyStaffCookies(result.cookies);
  return "ready";
}

export async function logoutStaff() {
  const result = await staffApi("/api/v1/auth/logout", {
    method: "POST",
    body: {},
    csrf: true,
  });
  await applyStaffCookies(
    result.cookies.length
      ? result.cookies
      : [
          { name: "ah_staff", value: "" },
          { name: "ah_staff_pending", value: "" },
          { name: "ah_csrf", value: "" },
        ],
  );
  redirect("/staff/login");
}

export async function currentStaff() {
  const result = await staffApi("/api/v1/auth/session");
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return null;
  const email = (result.data as { email?: unknown }).email;
  const role = (result.data as { role?: unknown }).role;
  if (typeof email !== "string" || typeof role !== "string") return null;
  return { email, role };
}
