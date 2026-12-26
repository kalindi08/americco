import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { CompanyHero } from "@/features/company/hero";
import { Shell } from "@/features/destinations/shell";
import { placeMetadata } from "@/features/destinations/seo";
import {
  experienceBySlug,
  experienceCustomizeHref,
  experienceSlugs,
  isExperienceSlug,
} from "@/features/experiences/catalog";
import { loadExperiencePackages } from "@/features/experiences/load";
import "../../home.css";
import "../../catalog.css";
import "../../experiences.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return experienceSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const experience = experienceBySlug(slug);
  if (!experience) return {};
  return placeMetadata({
    title: experience.heading,
    description: experience.short,
    path: `/experiences/${experience.slug}`,
  });
}

export default async function ExperiencePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  if (!isExperienceSlug(slug)) notFound();
  const experience = experienceBySlug(slug);
  if (!experience) notFound();
  const packages = await loadExperiencePackages(experience);
  const enquire = experienceCustomizeHref(experience);
  return (
    <Shell skip="Skip to experience">
      <CompanyHero
        title={experience.heading}
        lede={experience.short}
        photo={experience.photo}
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <p className="lede">{experience.more}</p>
        {packages.length ? (
          <section aria-labelledby="experience-packages">
            <h2 id="experience-packages">
              {packages.length} published{" "}
              {packages.length === 1 ? "holiday" : "holidays"}
            </h2>
            <PackageCards list={packages} />
          </section>
        ) : (
          <div className="recovery-panel" role="status">
            <p>
              No published packages match this experience yet. Research drafts
              stay hidden until an editor approves them.
            </p>
            <div className="recovery-actions">
              <Link href={enquire} prefetch={false} className="quote-primary">
                Customize a {experience.name.toLowerCase()} trip
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/experiences"
                prefetch={false}
                className="text-action"
              >
                Browse other experiences
              </Link>
            </div>
          </div>
        )}
        {packages.length ? (
          <p>
            <Link href={enquire} prefetch={false} className="text-action">
              Customize a {experience.name.toLowerCase()} trip
              <ArrowRight size={18} />
            </Link>
          </p>
        ) : null}
      </div>
    </Shell>
  );
}
