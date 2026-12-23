"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import FadeContent from "@/components/FadeContent";
import LogoLoop, { type LogoItem } from "@/components/LogoLoop";
import { formatPrice, type PackageSummary } from "../catalog/model";
import { countryCredits } from "../destinations/country-credits";
import {
  israelAdvisory,
  israelEntry,
  israelPlaces,
  type IsraelPlace,
} from "./israel";
import { israelCredits } from "./israel-photos";
import { activeOffers, type Offer } from "./offers";
import { Photo, type Photograph } from "./photography";

function previewCredit(photo: Photograph) {
  const credit = countryCredits[photo];
  if (!credit) return undefined;
  return {
    creator: credit.creator,
    licence: credit.licence.replace(/, owner review pending$/, ""),
    source: credit.source,
  };
}

type Banner = {
  id: string;
  title: string;
  description: string;
  photo: Photograph;
  credit?: { creator: string; licence: string; source: string };
  href: string;
  cta: string;
  packages: PackageSummary[];
  israel?: boolean;
};

function offerBanner(offer: Offer): Banner {
  return {
    id: offer.id,
    title: offer.title,
    description: offer.description,
    photo: offer.photo,
    credit: previewCredit(offer.photo),
    href: offer.href,
    cta: offer.cta,
    packages: [],
  };
}

function israelBanner(place: IsraelPlace, packages: PackageSummary[]): Banner {
  return {
    id: place.id,
    title: place.title,
    description: place.summary,
    photo: place.photo,
    credit: israelCredits[place.photo as keyof typeof israelCredits],
    href: "/destinations/israel",
    cta: packages.length ? "View packages" : "Explore destination",
    packages,
    israel: true,
  };
}

function PromoLoop({
  logos,
  direction,
  label,
  speed,
  renderItem,
}: {
  logos: LogoItem[];
  direction: "left" | "right";
  label: string;
  speed: number;
  renderItem: (item: LogoItem, key: string) => ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="logo-loop" data-paused={paused ? "true" : undefined}>
      <LogoLoop
        logos={logos}
        direction={direction}
        speed={speed}
        hoverSpeed={0}
        pauseOnHover
        paused={paused}
        fadeOut={false}
        intro={false}
        draggable={false}
        ariaLabel={label}
        renderItem={renderItem}
      />
      <button
        type="button"
        className="logo-loop-pause"
        aria-pressed={paused}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}

export function PromoMarquees({
  packages = [],
}: {
  packages?: PackageSummary[];
}) {
  const offers = activeOffers(new Date());
  const [banner, setBanner] = useState<Banner | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  function open(next: Banner, node: HTMLElement) {
    trigger.current = node;
    setBanner(next);
  }

  return (
    <div className="promo-marquees">
      {offers.length > 0 && (
        <section
          className="promo-row promo-offers"
          aria-labelledby="live-offers"
        >
          <h2 id="live-offers" className="promo-label">
            Live offers
          </h2>
          <PromoLoop
            logos={offers.map((offer) => ({
              title: offer.title,
              node: offer.title,
            }))}
            direction="left"
            label="live offers"
            speed={56}
            renderItem={(item, key) => {
              const offer = offers.find((entry) => entry.title === item.title);
              if (!offer) return null;
              const primary = key.startsWith("0-");
              return (
                <button
                  type="button"
                  className="promo-item"
                  tabIndex={primary ? 0 : -1}
                  onClick={(event) =>
                    open(offerBanner(offer), event.currentTarget)
                  }
                >
                  {offer.title}
                  {offer.destination !== offer.title && (
                    <span>{offer.destination}</span>
                  )}
                </button>
              );
            }}
          />
        </section>
      )}
      <section
        className="promo-row promo-israel"
        aria-labelledby="discover-israel"
      >
        <h2 id="discover-israel" className="promo-label">
          Discover Israel
        </h2>
        <PromoLoop
          logos={israelPlaces.map((place) => ({
            title: place.title,
            node: place.title,
          }))}
          direction="right"
          label="Discover Israel"
          speed={36}
          renderItem={(item, key) => {
            const place = israelPlaces.find(
              (entry) => entry.title === item.title,
            );
            if (!place) return null;
            const primary = key.startsWith("1-");
            return (
              <button
                type="button"
                className="promo-item"
                tabIndex={primary ? 0 : -1}
                onClick={(event) =>
                  open(israelBanner(place, packages), event.currentTarget)
                }
              >
                {place.title}
              </button>
            );
          }}
        />
      </section>
      {banner && (
        <Dialog
          banner
          title={banner.title}
          description={banner.description}
          onDismiss={() => setBanner(null)}
          onRestore={() => trigger.current?.focus()}
        >
          <FadeContent>
            <div className="promo-banner-photo">
              <Photo
                name={banner.photo}
                detail
                sizes="(max-width: 767px) 92vw, 40rem"
              />
            </div>
            {banner.credit && (
              <p className="promo-credit">
                Photo: {banner.credit.creator}, {banner.credit.licence}.{" "}
                <a
                  href={banner.credit.source}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Photo source
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            )}
            {banner.israel && (
              <div className="promo-notes">
                <p>{israelAdvisory.note}</p>
                <p>
                  <a
                    href={israelAdvisory.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Read the official travel advice
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {` · checked ${israelAdvisory.checked}`}
                </p>
                <p>{israelEntry.note}</p>
                <p>
                  <a
                    href={israelEntry.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Read the entry requirements
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </div>
            )}
            {banner.packages.length > 0 ? (
              <ul className="promo-packages">
                {banner.packages.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/holidays/${item.slug}`}>{item.title}</Link>
                    <span>
                      {item.duration_days} days
                      {item.price ? ` · ${formatPrice(item.price)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              banner.israel && (
                <p className="promo-empty">
                  No published package is listed for this place yet.
                </p>
              )
            )}
            <p className="promo-cta">
              <Button asChild>
                <Link
                  href={
                    banner.israel && banner.packages.length
                      ? "/holidays?country=israel"
                      : banner.href
                  }
                >
                  {banner.cta}
                </Link>
              </Button>
            </p>
          </FadeContent>
        </Dialog>
      )}
    </div>
  );
}
