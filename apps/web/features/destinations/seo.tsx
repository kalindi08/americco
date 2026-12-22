import type { Metadata } from "next";
import { photoSource } from "../home/photography";
import type { Photo } from "../catalog/model";
import type { Crumb } from "./hero";

const fallback = "http://127.0.0.1:3100";

// Server-only setting; an unexpected value falls back to the local preview origin.
export function siteUrl() {
  const value = process.env.SITE_URL ?? fallback;
  return /^https:\/\/[a-z0-9.-]+$|^http:\/\/127\.0\.0\.1:\d+$/.test(value)
    ? new URL(value)
    : new URL(fallback);
}

export function placeMetadata({
  title,
  description,
  path,
  photo,
}: {
  title: string;
  description: string;
  path: string;
  photo?: Photo | null;
}): Metadata {
  const image = photo ? photoSource(photo.key) : null;
  return {
    metadataBase: siteUrl(),
    title: `${title} | Americco Holidays — Design preview`,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Americco Holidays",
      title,
      description,
      url: path,
      ...(image && photo ? { images: [{ ...image, alt: photo.alt }] } : {}),
    },
  };
}

export function absolute(path: string) {
  return new URL(path, siteUrl()).toString();
}

export function breadcrumbData(trail: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

// A data block, not a script: browsers never execute it. `<` is escaped so text cannot close it.
export function JsonLd({ data }: { data: Record<string, unknown>[] }) {
  const graph = { "@context": "https://schema.org", "@graph": data };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
      }}
    />
  );
}
