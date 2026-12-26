import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { HolidayEnquiryForm } from "@/features/enquiry/holiday-form";
import { placeMetadata } from "@/features/destinations/seo";
import {
  cardSummary,
  readDirectory,
  type Card,
} from "@/features/destinations/model";
import { Shell } from "@/features/destinations/shell";
import {
  experienceBySlug,
  isExperienceSlug,
} from "@/features/experiences/catalog";
import { isPhotograph, Photo } from "@/features/home/photography";
import { listCountries } from "@/lib/api/destinations";
import "../home.css";
import "../catalog.css";
import "../destinations.css";

export const metadata = placeMetadata({
  title: "Customize a holiday",
  description:
    "Start a customized holiday request for a supported destination. No prices or availability are invented.",
  path: "/customize",
});

async function allCountries() {
  const items: Card[] = [];
  for (let page = 1; page <= 12; page++) {
    const result = await listCountries({ ...readDirectory({}), page });
    if (result.state !== "ok") return result;
    items.push(...result.data.items);
    if (result.data.offset + result.data.limit >= result.data.total) break;
  }
  return { state: "ok" as const, data: items };
}

export default async function CustomizePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = params.destination;
  const selected = typeof requested === "string" ? requested : "";
  const requestedExperience = params.experience;
  const experience =
    typeof requestedExperience === "string" &&
    isExperienceSlug(requestedExperience)
      ? experienceBySlug(requestedExperience)
      : null;
  const countries = await allCountries();
  const match =
    countries.state === "ok"
      ? countries.data.find((item) => item.slug === selected)
      : undefined;
  const enquiries = process.env.ENQUIRIES === "enabled";
  const photo =
    match?.photo && isPhotograph(match.photo.key)
      ? match.photo.key
      : match && isPhotograph(match.slug)
        ? match.slug
        : "peru";
  return (
    <Shell skip="Skip to customize">
      <div className="page-band enquiry-band">
        <div className="container-page">
          <h1>Customize your holiday</h1>
          <p className="lede">
            Choose a supported country. This preview does not invent prices,
            hotels or confirmed availability.
          </p>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        {countries.state !== "ok" ? (
          <div className="catalog-notice">
            <p>Destination information is temporarily unavailable</p>
            <Link href="/customize" prefetch={false} className="text-action">
              Try again
            </Link>
          </div>
        ) : (
          <div className="enquiry-stage">
            <div className="enquiry-photo">
              <Photo
                name={photo}
                priority
                sizes="(max-width: 1023px) 100vw, 42vw"
              />
              <div className="enquiry-photo-copy">
                <p>
                  {match
                    ? cardSummary(match)
                    : experience
                      ? experience.more
                      : "Start with a country, then share dates and traveller details."}
                </p>
              </div>
            </div>
            <section className="enquiry-panel" aria-labelledby="chosen">
              <h2 id="chosen">
                {match
                  ? match.name
                  : experience
                    ? experience.heading
                    : "Choose a destination"}
              </h2>
              <form
                className={
                  match ? "customize-form is-compact" : "customize-form"
                }
                action="/customize"
                method="get"
              >
                <label htmlFor="destination">Destination</label>
                <select
                  id="destination"
                  name="destination"
                  defaultValue={match?.slug ?? ""}
                >
                  <option value="">Choose a country</option>
                  {countries.data.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <button type="submit" className="quote-primary">
                  Continue
                </button>
              </form>
              {match ? (
                <div className="quote-actions">
                  <Link
                    href={match.path}
                    prefetch={false}
                    className="text-action"
                  >
                    Open the destination guide <ArrowRight size={18} />
                  </Link>
                  <Link
                    href={`/contact?destination=${match.slug}`}
                    prefetch={false}
                    className="text-action"
                  >
                    Request a quote <ArrowRight size={18} />
                  </Link>
                </div>
              ) : null}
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
                    Enquiries are switched off on this preview, so this page
                    does not collect contact details.
                  </p>
                ))}
            </section>
          </div>
        )}
      </div>
    </Shell>
  );
}
