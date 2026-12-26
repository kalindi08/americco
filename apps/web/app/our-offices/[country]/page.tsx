import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { Unavailable } from "@/features/catalog/states";
import { CompanyHero } from "@/features/company/hero";
import { QuoteInvite } from "@/features/destinations/quote";
import { placeMetadata } from "@/features/destinations/seo";
import { readFilters } from "@/features/catalog/model";
import { isPhotograph } from "@/features/home/photography";
import { CountryFlag } from "@/features/offices/flag";
import { officeSlug } from "@/features/offices/paths";
import { listPackages } from "@/lib/api/catalog";
import { countrySummary } from "@/features/destinations/model";
import { getCountry, listOffices } from "@/lib/api/destinations";
import "../../home.css";
import "../../catalog.css";
import "../../destinations.css";

type Props = { params: Promise<{ country: string }> };

export async function generateMetadata({ params }: Props) {
  const { country } = await params;
  const offices = await listOffices();
  const office =
    offices.state === "ok"
      ? offices.data.find((item) => officeSlug(item.path) === country)
      : undefined;
  if (!office) return { title: "Office | Americco Holidays" };
  return placeMetadata({
    title: `${office.country} office`,
    description: `FastMyTrip branch country: ${office.country}. Address and contact details stay unpublished until verified.`,
    path: `/our-offices/${country}`,
  });
}

export default async function OfficePage({ params }: Props) {
  await connection();
  const { country } = await params;
  const offices = await listOffices();
  if (offices.state !== "ok")
    return (
      <>
        <div className="page-band">
          <div className="container-page">
            <h1>Our offices</h1>
          </div>
        </div>
        <div className="container-page catalog-body">
          <Unavailable retry={`/our-offices/${country}`} />
        </div>
      </>
    );
  const office = offices.data.find((item) => officeSlug(item.path) === country);
  if (!office) notFound();
  const place = await getCountry(country);
  const packages = await listPackages(readFilters({ country }), 3);
  const photo = isPhotograph(country) ? country : "mountains";
  const others = offices.data.filter((item) => item.iso2 !== office.iso2);
  return (
    <>
      <CompanyHero
        title={office.country}
        lede="Americco Holidays can help you plan. Booking and payment stay with FastMyTrip. This page does not publish an unverified street address, phone number or staff list."
        photo={photo}
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="story-layout">
          <section className="detail-section" aria-labelledby="overview">
            <h2 id="overview">Overview</h2>
            {place.state === "ok" ? (
              <p>{countrySummary(place.data)}</p>
            ) : (
              <p>
                Country details for this branch are not available on this
                preview.
              </p>
            )}
            <dl className="office-facts">
              <div>
                <dt>Country</dt>
                <dd>
                  <CountryFlag iso2={office.iso2} />
                  {office.country}
                </dd>
              </div>
              <div>
                <dt>City</dt>
                <dd>{office.city ?? "To be confirmed"}</dd>
              </div>
              <div>
                <dt>Address and contact</dt>
                <dd>
                  {office.contact_verified_at
                    ? [office.address, office.phone, office.email, office.hours]
                        .filter(Boolean)
                        .join(" · ")
                    : "To be confirmed"}
                </dd>
              </div>
            </dl>
            {place.state === "ok" && (
              <Link
                href={place.data.path}
                prefetch={false}
                className="text-action"
              >
                Destination guide for {place.data.name} <ArrowRight size={18} />
              </Link>
            )}
          </section>
          <aside className="detail-card">
            <h2>Ask a consultant</h2>
            <p>
              Local phone numbers and hours are unpublished until verified. Use
              the quote page for this country.
            </p>
            <Link
              href={`/contact?destination=${country}`}
              prefetch={false}
              className="quote-primary"
            >
              Contact about {office.country} <ArrowRight size={18} />
            </Link>
          </aside>
        </div>
        {packages.state === "ok" && packages.data.items.length > 0 ? (
          <section className="detail-section" aria-labelledby="regional">
            <h2 id="regional">Holidays linked to {office.country}</h2>
            <PackageCards list={packages.data.items} />
          </section>
        ) : (
          <QuoteInvite place={office.country} destination={country} />
        )}
        <section className="detail-section" aria-labelledby="other-offices">
          <h2 id="other-offices">Other branch countries</h2>
          <ul className="plain-list">
            {others.map((item) => {
              const slug = officeSlug(item.path);
              return (
                <li key={item.iso2}>
                  <Link
                    href={slug ? `/our-offices/${slug}` : "/our-offices"}
                    prefetch={false}
                  >
                    <CountryFlag iso2={item.iso2} />
                    {item.country}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
