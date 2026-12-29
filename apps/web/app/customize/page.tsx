import { Suspense } from "react";
import { PhotoCredits } from "@/features/catalog/photo-credits";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { HolidayEnquiryForm } from "@/features/enquiry/holiday-form";
import { placeMetadata } from "@/features/destinations/seo";
import { CountryChoice } from "./country-choice";
import "./customize.css";
import { Shell } from "@/features/destinations/shell";
import {
  experienceBySlug,
  isExperienceSlug,
} from "@/features/experiences/catalog";

import { customizeCountries } from "@/lib/api/destinations";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Customize a holiday",
  description:
    "Start a customized holiday request for a supported destination. No prices or availability are invented.",
  path: "/customize",
});

export default async function CustomizePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <Shell skip="Skip to customize">
      <div className="custom-trip">
        <div id="details" tabIndex={-1} className="container-page">
          <Suspense
            fallback={
              <div className="country-pending" role="status">
                Loading destinations…
                <div className="country-grid" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="skeleton" />
                  ))}
                </div>
              </div>
            }
          >
            <CountryPanel params={params} />
          </Suspense>
        </div>
      </div>
    </Shell>
  );
}

async function CountryPanel({
  params,
}: {
  params: Record<string, string | string[] | undefined>;
}) {
  const requested = params.destination;
  const selected = typeof requested === "string" ? requested : "";
  const requestedExperience = params.experience;
  const experience =
    typeof requestedExperience === "string" &&
    isExperienceSlug(requestedExperience)
      ? experienceBySlug(requestedExperience)
      : null;
  const countries = await customizeCountries();
  const match =
    countries.state === "ok"
      ? countries.data.find((item) => item.slug === selected)
      : undefined;
  const retry = new URLSearchParams();
  if (/^[a-z0-9-]{1,64}$/.test(selected)) retry.set("destination", selected);
  if (experience && typeof requestedExperience === "string")
    retry.set("experience", requestedExperience);
  const retryHref = retry.size ? "/customize?" + retry : "/customize";
  const enquiries = process.env.ENQUIRIES === "enabled";
  const choosing = !enquiries || (!match && !experience);
  return (
    <>
      {countries.state !== "ok" ? (
        <div className="catalog-notice">
          <p>Destination information is temporarily unavailable</p>
          <a href={retryHref} className="text-action">
            Try again
          </a>
        </div>
      ) : (
        <section>
          {choosing ? (
            <CountryChoice
              choices={countries.data.map(({ slug, name }) => ({
                label: name,
                value: slug,
              }))}
              initial={
                match?.slug ??
                (typeof params.choice === "string" ? params.choice : "")
              }
              experience={experience ? String(requestedExperience) : undefined}
            />
          ) : (
            <h1 className="sr-only">Customize your holiday</h1>
          )}
          {countries.partial && (
            <p role="status">
              Some destinations are temporarily unavailable.{" "}
              <a className="text-action" href={retryHref}>
                Reload destinations
              </a>
            </p>
          )}
          {(match || experience) &&
            (enquiries ? (
              <HolidayEnquiryForm
                kind="customize"
                destination={match?.slug ?? ""}
                initialStyle={experience?.holidayStyle ?? ""}
                places={countries.data.map((item) => ({
                  value: item.slug,
                  label: item.name,
                }))}
              />
            ) : (
              <p>
                Enquiries are switched off on this preview, so this page does
                not collect contact details.
              </p>
            ))}
          {match ? (
            <div className="quote-actions">
              <Link href={match.path} prefetch={false} className="text-action">
                Explore {match.name} <ArrowRight size={18} />
              </Link>
              <Link
                href={`/contact?destination=${match.slug}`}
                prefetch={false}
                className="text-action"
              >
                Request a quote for {match.name} <ArrowRight size={18} />
              </Link>
            </div>
          ) : null}
          {choosing && (
            <PhotoCredits
              photos={[
                "israel-jerusalem",
                "india-agra",
                "kenya-amboseli",
                "bali",
              ].map((key) => ({ key }))}
            />
          )}
        </section>
      )}
    </>
  );
}
