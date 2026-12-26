"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearApiCache } from "@/lib/api/client";
import { staffApi } from "@/lib/api/staff";

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function saveDestination(slug: string, form: FormData) {
  if (!slugPattern.test(slug) || slug.length > 64) return;
  const introduction = String(form.get("introduction") ?? "").trim();
  const seoTitle = String(form.get("seo_title") ?? "").trim();
  const seoDescription = String(form.get("seo_description") ?? "").trim();
  const result = await staffApi(`/api/v1/admin/destinations/${slug}`, {
    method: "PATCH",
    body: {
      summary: String(form.get("summary") ?? "").trim(),
      introduction: introduction || null,
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
      featured: form.get("featured") === "on",
    },
    csrf: true,
  });
  revalidatePath(`/admin/destinations/${slug}`);
  revalidatePath("/destinations");
  revalidatePath(`/destinations/${slug}`);
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/destinations/${slug}?saved=1`
      : `/admin/destinations/${slug}?saved=0`,
  );
}

export async function publishDestination(slug: string, publish: boolean) {
  if (!slugPattern.test(slug) || slug.length > 64) return;
  const result = await staffApi(
    `/api/v1/admin/destinations/${slug}/${publish ? "publish" : "unpublish"}`,
    { method: "POST", body: {}, csrf: true },
  );
  revalidatePath("/admin/destinations");
  revalidatePath(`/admin/destinations/${slug}`);
  revalidatePath("/destinations");
  revalidatePath(`/destinations/${slug}`);
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/destinations/${slug}?saved=1`
      : `/admin/destinations/${slug}?publish=0`,
  );
}

function validSlug(value: string) {
  return slugPattern.test(value) && value.length <= 64;
}

export async function saveCity(country: string, city: string, form: FormData) {
  if (!validSlug(country) || !validSlug(city)) return;
  const introduction = String(form.get("introduction") ?? "").trim();
  const seoTitle = String(form.get("seo_title") ?? "").trim();
  const seoDescription = String(form.get("seo_description") ?? "").trim();
  const result = await staffApi(
    `/api/v1/admin/destinations/${country}/cities/${city}`,
    {
      method: "PATCH",
      body: {
        summary: String(form.get("summary") ?? "").trim(),
        introduction: introduction || null,
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
        featured: form.get("featured") === "on",
      },
      csrf: true,
    },
  );
  revalidatePath(`/admin/destinations/${country}/${city}`);
  revalidatePath(`/destinations/${country}/${city}`);
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/destinations/${country}/${city}?saved=1`
      : `/admin/destinations/${country}/${city}?saved=0`,
  );
}

export async function publishCity(
  country: string,
  city: string,
  publish: boolean,
) {
  if (!validSlug(country) || !validSlug(city)) return;
  const result = await staffApi(
    `/api/v1/admin/destinations/${country}/cities/${city}/${publish ? "publish" : "unpublish"}`,
    { method: "POST", body: {}, csrf: true },
  );
  revalidatePath(`/admin/destinations/${country}`);
  revalidatePath(`/admin/destinations/${country}/${city}`);
  revalidatePath(`/destinations/${country}/${city}`);
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/destinations/${country}/${city}?saved=1`
      : `/admin/destinations/${country}/${city}?publish=0`,
  );
}

export async function saveAttraction(
  country: string,
  city: string,
  attraction: string,
  form: FormData,
) {
  if (!validSlug(country) || !validSlug(city) || !validSlug(attraction)) return;
  const description = String(form.get("description") ?? "").trim();
  const seoTitle = String(form.get("seo_title") ?? "").trim();
  const seoDescription = String(form.get("seo_description") ?? "").trim();
  const result = await staffApi(
    `/api/v1/admin/destinations/${country}/cities/${city}/attractions/${attraction}`,
    {
      method: "PATCH",
      body: {
        summary: String(form.get("summary") ?? "").trim(),
        description: description || null,
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
        featured: form.get("featured") === "on",
      },
      csrf: true,
    },
  );
  revalidatePath(`/admin/destinations/${country}/${city}/${attraction}`);
  revalidatePath(`/destinations/${country}/${city}/${attraction}`);
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/destinations/${country}/${city}/${attraction}?saved=1`
      : `/admin/destinations/${country}/${city}/${attraction}?saved=0`,
  );
}

export async function publishAttraction(
  country: string,
  city: string,
  attraction: string,
  publish: boolean,
) {
  if (!validSlug(country) || !validSlug(city) || !validSlug(attraction)) return;
  const result = await staffApi(
    `/api/v1/admin/destinations/${country}/cities/${city}/attractions/${attraction}/${publish ? "publish" : "unpublish"}`,
    { method: "POST", body: {}, csrf: true },
  );
  revalidatePath(`/admin/destinations/${country}/${city}`);
  revalidatePath(`/admin/destinations/${country}/${city}/${attraction}`);
  revalidatePath(`/destinations/${country}/${city}/${attraction}`);
  clearApiCache();
  redirect(
    result.status === 200
      ? `/admin/destinations/${country}/${city}/${attraction}?saved=1`
      : `/admin/destinations/${country}/${city}/${attraction}?publish=0`,
  );
}
