import { listPackages } from "@/lib/api/catalog";
import { listCountries } from "@/lib/api/destinations";
import { readDirectory } from "@/features/destinations/model";
import {
  experiences,
  packagesForExperience,
  type ExperienceCopy,
} from "./catalog";

async function interestCountries(interest: string) {
  const slugs = new Set<string>();
  for (let page = 1; page <= 12; page++) {
    const result = await listCountries({
      ...readDirectory({ interest }),
      page,
    });
    if (result.state !== "ok") break;
    for (const item of result.data.items) slugs.add(item.slug);
    if (result.data.offset + result.data.limit >= result.data.total) break;
  }
  return slugs;
}

export async function loadPublishedPackages() {
  const result = await listPackages(
    { country: "", style: "", length: "", page: 1 },
    24,
  );
  return result.state === "ok" ? result.data.items : [];
}

export async function loadExperiencePackages(experience: ExperienceCopy) {
  const items = await loadPublishedPackages();
  const countries = experience.interest
    ? await interestCountries(experience.interest)
    : new Set<string>();
  return packagesForExperience(items, experience, countries);
}

export async function loadExperienceIndex() {
  const items = await loadPublishedPackages();
  const interestCache = new Map<string, Set<string>>();
  const rows = [];
  for (const experience of experiences) {
    let countries = new Set<string>();
    if (experience.interest) {
      const cached = interestCache.get(experience.interest);
      countries = cached ?? (await interestCountries(experience.interest));
      if (!cached) interestCache.set(experience.interest, countries);
    }
    rows.push({
      experience,
      packages: packagesForExperience(items, experience, countries),
    });
  }
  return rows;
}
