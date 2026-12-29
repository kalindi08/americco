import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/features/home/photography";
import { collectionCandidates } from "@/lib/api/catalog";
import { CollectionCopy } from "./collection-copy";
import { CollectionReveal } from "./collection-reveal";
import {
  collectionById,
  collections,
  packagesForCollection,
  type CollectionCopy as Copy,
} from "./collections";
import type { CollectionId, PackageSummary } from "./model";
import { PackageCollectionCarousel } from "./package-collection-carousel";
import { CardGridSkeleton } from "./skeleton";

function CollectionBand({
  copy,
  list,
}: {
  copy: Copy;
  list: PackageSummary[];
}) {
  return (
    <CollectionReveal
      className={`collection-band collection-${copy.id}`}
      labelledBy={`collection-${copy.id}`}
    >
      {copy.id === "israel" && (
        <div className="collection-media" aria-hidden="true">
          <Photo name={copy.photo} lazy decorative sizes="100vw" />
        </div>
      )}
      <div className="container-page collection-inner">
        <div className="section-heading collection-heading">
          <div>
            <h2 id={`collection-${copy.id}`} tabIndex={-1}>
              {copy.heading}
            </h2>
            <CollectionCopy short={copy.short} more={copy.more} />
            {list.length ? (
              <p className="collection-count">
                {list.length}{" "}
                {list.some((item) => item.indication) ? "" : "published "}
                {list.length === 1 ? "holiday" : "holidays"}
              </p>
            ) : null}
          </div>
          <Link href={copy.viewAll} prefetch={false} className="text-action">
            View all packages
            <ArrowRight size={18} />
          </Link>
        </div>
        {list.length ? (
          <PackageCollectionCarousel
            list={
              list.some((item) => item.indication) ? list.slice(0, 8) : list
            }
            label={copy.heading}
            controls="plain"
          />
        ) : (
          <div className="catalog-notice collection-empty" role="status">
            <p>
              No published packages are in this collection yet. Research drafts
              stay hidden until an editor approves them.
            </p>
            <Link href={copy.enquire} prefetch={false} className="text-action">
              Customize a trip
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </CollectionReveal>
  );
}

export async function HomeCollections() {
  const result = await collectionCandidates();
  const items = result.state === "ok" ? result.data.items : [];
  return (
    <div className="home-collections">
      {collections.map((copy) => (
        <CollectionBand
          key={copy.id}
          copy={copy}
          list={
            result.state === "ok" ? packagesForCollection(items, copy.id) : []
          }
        />
      ))}
      {result.state !== "ok" && (
        <p className="container-page results-note" role="status">
          Holiday collections are unavailable just now. You can still browse{" "}
          <Link href="/holidays">all holiday packages</Link>.
        </p>
      )}
    </div>
  );
}

export function HomeCollectionsSkeleton() {
  return (
    <div className="home-collections" aria-hidden="true">
      {collections.map((copy) => (
        <div key={copy.id} className={`collection-band collection-${copy.id}`}>
          <div className="container-page collection-inner">
            <h2>{copy.heading}</h2>
            <CardGridSkeleton count={4} announce={false} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function collectionMetadata(id: CollectionId) {
  const copy = collectionById(id);
  return {
    title: `${copy.listingTitle} | Americco Holidays — Design preview`,
    description: copy.short,
    alternates: { canonical: copy.viewAll },
  };
}
