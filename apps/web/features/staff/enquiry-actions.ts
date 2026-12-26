"use server";

import { revalidatePath } from "next/cache";
import { staffApi } from "@/lib/api/staff";

const idPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type RevealedEnquiry = {
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  revealed: true;
};

export async function revealEnquiry(
  id: string,
): Promise<RevealedEnquiry | null> {
  if (!idPattern.test(id)) return null;
  const result = await staffApi(`/api/v1/admin/enquiries/${id}/reveal`, {
    method: "POST",
    body: {},
    csrf: true,
  });
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
  if (result.status !== 200 || !result.data || typeof result.data !== "object")
    return null;
  const data = result.data as Record<string, unknown>;
  if (typeof data.name !== "string") return null;
  return {
    name: data.name,
    email: typeof data.email === "string" ? data.email : null,
    phone: typeof data.phone === "string" ? data.phone : null,
    message: typeof data.message === "string" ? data.message : "",
    revealed: true,
  };
}

export async function updateEnquiryStatus(id: string, form: FormData) {
  if (!idPattern.test(id)) return;
  const status = String(form.get("status") ?? "");
  if (
    !["new", "contacted", "in_progress", "resolved", "closed"].includes(status)
  )
    return;
  await staffApi(`/api/v1/admin/enquiries/${id}`, {
    method: "PATCH",
    body: { status },
    csrf: true,
  });
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
}
