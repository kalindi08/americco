import Link from "next/link";
import type { ReactNode } from "react";
import { Photo } from "../home/photography";
import type { Photo as PhotoData } from "../catalog/model";
import { PhotoCredit } from "./credit";
import type { GalleryPhoto } from "./model";

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        {trail.map((crumb) => (
          <li key={crumb.path}>
            <Link href={crumb.path} prefetch={false}>
              {crumb.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ReviewNote({ review }: { review: boolean }) {
  if (!review) return null;
  return (
    <p className="review-note">
      <b>Draft for review.</b> Facts on this page have not been checked by an
      editor yet. Confirm details with official sources before you travel.
    </p>
  );
}

export function PlaceHero({
  trail,
  title,
  summary,
  meta,
  review,
  photo,
  gallery,
}: {
  trail: Crumb[];
  title: string;
  summary: string;
  meta?: ReactNode;
  review: boolean;
  photo: PhotoData | null;
  gallery: GalleryPhoto[];
}) {
  const credit = gallery.find((item) => item.role === "hero");
  const copy = (
    <>
      <Breadcrumbs trail={trail} />
      <h1>{title}</h1>
      <p className="lede">{summary}</p>
      {meta}
      <ReviewNote review={review} />
      {photo && credit && (
        <p className="place-hero-credit">
          <PhotoCredit photo={credit} className="photo-credit" />
        </p>
      )}
    </>
  );
  if (!photo)
    return (
      <div className="page-band">
        <div className="container-page">{copy}</div>
      </div>
    );
  return (
    <div className="company-hero place-hero">
      <div className="company-hero-photo">
        <Photo name={photo.key} priority sizes="100vw" />
      </div>
      <div className="container-page company-hero-copy">{copy}</div>
    </div>
  );
}
