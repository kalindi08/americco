"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearApiCache } from "@/lib/api/client";
import { staffApi } from "@/lib/api/staff";

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const categories = new Set(["israel", "india", "international", "pilgrimage"]);

function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export async function savePackage(slug: string, form: FormData) {
  if (!slugPattern.test(slug) || slug.length > 64) return;
  const duration = Number(form.get("duration_days"));
  if (!Number.isInteger(duration) || duration < 1 || duration > 60) return;
  const itinerary = Array.from({ length: duration }, (_, index) => {
    const day = index + 1;
    const description = String(form.get(`day-${day}-description`) ?? "").trim();
    const location = String(form.get(`day-${day}-location`) ?? "").trim();
    const meals = String(form.get(`day-${day}-meals`) ?? "").trim();
    const accommodation = String(
      form.get(`day-${day}-accommodation`) ?? "",
    ).trim();
    return {
      day,
      title: String(form.get(`day-${day}-title`) ?? "").trim(),
      description: description || null,
      location: location || null,
      activities: lines(form.get(`day-${day}-activities`)).slice(0, 8),
      optional_activities: lines(form.get(`day-${day}-optional`)).slice(0, 6),
      meals: meals || null,
      accommodation: accommodation || null,
    };
  });
  const photos = String(form.get("photos") ?? "")
    .split(/[,\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
  const source_urls = lines(form.get("source_urls")).filter((item) =>
    item.startsWith("https://"),
  );
  const chosen = form
    .getAll("categories")
    .map(String)
    .filter((item) => categories.has(item));
  const result = await staffApi(`/api/v1/admin/packages/${slug}`, {
    method: "PATCH",
    body: {
      title: String(form.get("title") ?? "").trim(),
      overview: String(form.get("overview") ?? "").trim(),
      inclusions: lines(form.get("inclusions")),
      exclusions: lines(form.get("exclusions")),
      itinerary,
      categories: chosen,
      featured: form.get("featured") === "on",
      source_urls,
      photos,
      short_description:
        String(form.get("short_description") ?? "").trim() || undefined,
      route: String(form.get("route") ?? "").trim() || undefined,
      start_place: String(form.get("start_place") ?? "").trim() || undefined,
      end_place: String(form.get("end_place") ?? "").trim() || undefined,
      highlights: lines(form.get("highlights")).slice(0, 8),
      interests: lines(form.get("interests")).slice(0, 6),
      accommodation:
        String(form.get("accommodation") ?? "").trim() || undefined,
      meals: String(form.get("meals") ?? "").trim() || undefined,
      transport: String(form.get("transport") ?? "").trim() || undefined,
      optional_activities: lines(form.get("optional_activities")).slice(0, 8),
      seasonal: String(form.get("seasonal") ?? "").trim() || undefined,
      editorial_status:
        String(form.get("editorial_status") ?? "").trim() || undefined,
    },
    csrf: true,
  });
  revalidatePath(`/admin/packages/${slug}`);
  revalidatePath("/");
  revalidatePath("/holidays");
  revalidatePath(`/holidays/${slug}`);
  revalidatePath("/packages/israel");
  revalidatePath("/packages/trending");
  revalidatePath("/packages/india");
  revalidatePath("/packages/international");
  revalidatePath("/packages/pilgrimage");
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/packages/${slug}?saved=1`
      : `/admin/packages/${slug}?saved=0`,
  );
}

export async function publishPackage(slug: string, publish: boolean) {
  if (!slugPattern.test(slug) || slug.length > 64) return;
  const result = await staffApi(
    `/api/v1/admin/packages/${slug}/${publish ? "publish" : "unpublish"}`,
    { method: "POST", body: {}, csrf: true },
  );
  revalidatePath("/admin/packages");
  revalidatePath(`/admin/packages/${slug}`);
  revalidatePath("/");
  revalidatePath("/holidays");
  revalidatePath(`/holidays/${slug}`);
  revalidatePath("/packages/israel");
  revalidatePath("/packages/trending");
  revalidatePath("/packages/india");
  revalidatePath("/packages/international");
  revalidatePath("/packages/pilgrimage");
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/packages/${slug}?saved=1`
      : `/admin/packages/${slug}?publish=0`,
  );
}
