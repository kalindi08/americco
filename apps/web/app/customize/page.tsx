import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import {
  cardSummary,
  readDirectory,
  type Card,
} from "@/features/destinations/model";
import { Shell } from "@/features/destinations/shell";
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
  const requested = (await searchParams).destination;
  const selected = typeof requested === "string" ? requested : "";
  const countries = await allCountries();
  const match =
    countries.state === "ok"
      ? countries.data.find((item) => item.slug === selected)
      : undefined;
  const photo =
    match?.photo && isPhotograph(match.photo.key)
      ? match.photo.key
      : match && isPhotograph(match.slug)
        ? match.slug
        : null;
  return (
    <Shell skip="Skip to customize">
      <CompanyHero
        title="Customize your holiday"
        lede="Choose a supported country. This preview does not invent prices, hotels or confirmed availability."
        photo="peru"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        {countries.state !== "ok" ? (
          <div className="catalog-notice">
            <p>Destination information is temporarily unavailable</p>
            <Link href="/customize" prefetch={false} className="text-action">
              Try again
            </Link>
          </div>
        ) : (
          <div
            className={
              photo ? "customize-layout" : "customize-layout customize-solo"
            }
          >
            {photo && (
              <div className="detail-photo">
                <Photo name={photo} detail />
              </div>
            )}
            <form className="customize-form" action="/customize" method="get">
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
          </div>
        )}
        {match && (
          <section className="detail-section" aria-labelledby="chosen">
            <h2 id="chosen">{match.name}</h2>
            <p>{cardSummary(match)}</p>
            <div className="quote-actions">
              <Link href={match.path} prefetch={false} className="text-action">
                Open the destination guide <ArrowRight size={18} />
              </Link>
              <Link
                href={`/contact?destination=${match.slug}`}
                prefetch={false}
                className="quote-primary"
              >
                Request a quote <ArrowRight size={18} />
              </Link>
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}
