import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MapPin } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PackageCards } from "@/features/catalog/cards";
import { PageHeader } from "@/features/catalog/page-header";
import { Unavailable } from "@/features/catalog/states";
import { SiteFooter } from "@/features/home/footer";
import { Photo } from "@/features/home/photography";
import { getDestination } from "@/lib/api/catalog";
import "../../home.css";
import "../../catalog.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const result = await getDestination((await params).slug);
  if (result.state !== "ok")
    return { title: "Destination | Americco Holidays" };
  return {
    title: `${result.data.name} | Americco Holidays — Design preview`,
    description: result.data.description.slice(0, 155),
  };
}

export default async function Destination({ params }: Props) {
  await connection();
  const { slug } = await params;
  const result = await getDestination(slug);
  if (result.state === "missing") notFound();
  const place = result.state === "ok" ? result.data : null;
  return (
    <div className="homepage catalog-page">
      <a className="skip-link" href="#details">
        Skip to holidays
      </a>
      <PageHeader current="/destinations" />
      <main>
        <div className="page-band">
          {place ? (
            <div className="container-page detail-hero">
              <div>
                <nav className="breadcrumb" aria-label="Breadcrumb">
                  <ol>
                    <li>
                      <Link href="/destinations" prefetch={false}>
                        Destinations
                      </Link>
                    </li>
                  </ol>
                </nav>
                <h1>{place.name}</h1>
                <p className="lede">{place.summary}</p>
                <ul className="detail-meta">
                  <li>
                    <MapPin size={16} /> {place.country} · {place.region}
                  </li>
                </ul>
                {place.source === "sample" && (
                  <p className="sample-note">
                    Sample destination · No live prices or availability
                  </p>
                )}
              </div>
              {place.photo && (
                <div className="detail-photo">
                  <Photo name={place.photo.key} detail />
                </div>
              )}
            </div>
          ) : (
            <div className="container-page">
              <h1>Destinations</h1>
            </div>
          )}
        </div>
        <div id="details" tabIndex={-1} className="container-page catalog-body">
          {place ? (
            <>
              <p className="destination-story">{place.description}</p>
              <section
                className="home-section"
                aria-labelledby="destination-holidays"
              >
                <div className="section-heading">
                  <h2 id="destination-holidays">Holidays in {place.name}</h2>
                </div>
                {place.packages.length ? (
                  <PackageCards list={place.packages} />
                ) : (
                  <div className="catalog-notice">
                    <p>No holidays here yet</p>
                    <Link
                      href="/holidays"
                      prefetch={false}
                      className="text-action"
                    >
                      Browse all holidays
                    </Link>
                  </div>
                )}
              </section>
            </>
          ) : (
            <Unavailable retry={`/destinations/${slug}`} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
