import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { plural } from "@/features/catalog/model";
import { PlaceCards } from "@/features/destinations/cards";
import { Breadcrumbs, type Crumb } from "@/features/destinations/hero";
import {
  JsonLd,
  breadcrumbData,
  placeMetadata,
} from "@/features/destinations/seo";
import { Shell, UnavailablePage } from "@/features/destinations/shell";
import { getRegion, listCategories } from "@/lib/api/destinations";
import "../../../home.css";
import "../../../catalog.css";
import "../../../destinations.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const result = await getRegion(slug);
  if (result.state !== "ok")
    return { title: "Destinations | Americco Holidays" };
  return placeMetadata({
    title: `${result.data.name} destinations`,
    description:
      result.data.summary ?? `Countries to explore in ${result.data.name}.`,
    path: `/destinations/region/${slug}`,
  });
}

export default async function RegionPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const [result, categories] = await Promise.all([
    getRegion(slug),
    listCategories(),
  ]);
  if (result.state === "missing") notFound();
  if (result.state !== "ok")
    return (
      <UnavailablePage
        title="Destinations"
        retry={`/destinations/region/${slug}`}
      />
    );
  const region = result.data;
  const names =
    categories.state === "ok"
      ? Object.fromEntries(
          categories.data.map((item) => [item.slug, item.name]),
        )
      : {};
  const trail: Crumb[] = [
    { name: "Destinations", path: "/destinations" },
    ...(region.continent ? [region.continent] : []),
  ];
  const path = `/destinations/region/${slug}`;
  return (
    <Shell skip="Skip to countries">
      <JsonLd
        data={[breadcrumbData([...trail, { name: region.name, path }])]}
      />
      <div className="page-band">
        <div className="container-page">
          <Breadcrumbs trail={trail} />
          <h1>{region.name}</h1>
          <p className="lede">
            {region.summary ?? `Countries to explore in ${region.name}`}
          </p>
        </div>
      </div>
      <section
        id="details"
        tabIndex={-1}
        className="container-page catalog-body"
        aria-labelledby="results-title"
      >
        <div className="results-head">
          <h2 id="results-title">
            {plural(region.countries.length, "country", "countries")}
          </h2>
          <Link href="/destinations" prefetch={false} className="text-action">
            All destinations
          </Link>
        </div>
        {region.countries.some((item) => item.review) && (
          <p className="results-note">
            Drafts for review. Facts have not been checked by an editor yet.
          </p>
        )}
        {region.countries.length ? (
          <PlaceCards list={region.countries} names={names} />
        ) : (
          <div className="catalog-notice">
            <p>No countries here yet</p>
            <Link href="/destinations" prefetch={false} className="text-action">
              Browse all destinations
            </Link>
          </div>
        )}
      </section>
    </Shell>
  );
}
