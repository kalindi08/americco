import Link from "next/link";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { CompanyHero } from "@/features/company/hero";
import { Shell } from "@/features/destinations/shell";
import { placeMetadata } from "@/features/destinations/seo";
import { experiences } from "@/features/experiences/catalog";
import { Photo } from "@/features/home/photography";
import "../home.css";
import "../catalog.css";
import "../experiences.css";

export const metadata = placeMetadata({
  title: "Explore by experience",
  description:
    "Browse Americco holiday ideas by travel experience. Packages appear only when published catalogue fields support the match.",
  path: "/experiences",
});

export default async function ExperiencesPage() {
  await connection();
  return (
    <Shell skip="Skip to experiences">
      <CompanyHero
        title="Explore by experience"
        lede="Family, honeymoon, pilgrimage and other travel feelings. No tour counts or prices are invented here."
        photo="islands"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <div className="experience-index">
          {experiences.map((item, index) => (
            <Link
              key={item.slug}
              href={`/experiences/${item.slug}`}
              prefetch={false}
              className="experience-card"
            >
              <span className="experience-card-photo">
                <Photo
                  name={item.photo}
                  lazy={index > 2}
                  priority={index < 3}
                  sizes="(max-width:767px) 92vw, 22rem"
                />
              </span>
              <span className="experience-card-copy">
                <span className="experience-card-name">{item.name}</span>
                <span>{item.short}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
