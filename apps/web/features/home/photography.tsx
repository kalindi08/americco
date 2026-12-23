import type { StaticImageData } from "next/image";
import islands from "./photos/islands.webp";
import islandsCompact from "./photos/islands-small.webp";
import islandsWide from "./photos/islands-wide.webp";
import mountains from "./photos/mountains.webp";
import mountainsCompact from "./photos/mountains-small.webp";
import mountainsWide from "./photos/mountains-wide.webp";
import valley from "./photos/valley.webp";
import valleyCompact from "./photos/valley-small.webp";
import valleyWide from "./photos/valley-wide.webp";
import bali from "./photos/bali.webp";
import baliCompact from "./photos/bali-card.webp";
import jaipur from "./photos/jaipur.webp";
import jaipurCompact from "./photos/jaipur-card.webp";
import switzerland from "./photos/switzerland.webp";
import switzerlandCompact from "./photos/switzerland-card.webp";
import dubai from "./photos/dubai.webp";
import dubaiCompact from "./photos/dubai-card.webp";
import thailand from "./photos/thailand.webp";
import thailandCompact from "./photos/thailand-card.webp";
import cappadocia from "./photos/cappadocia.webp";
import cappadociaCompact from "./photos/cappadocia-card.webp";
import krabi from "./photos/krabi.webp";
import krabiCompact from "./photos/krabi-card.webp";
import temple from "./photos/temple.webp";
import templeCompact from "./photos/temple-card.webp";
import alpine from "./photos/alpine.webp";
import alpineCompact from "./photos/alpine-card.webp";
import { countryPhotos } from "./country-photos";
import { israelPhotos } from "./israel-photos";

// The CDN renditions are bundled locally. No image proxy, remote URLs or inline CSS.
type Photo = {
  main: StaticImageData;
  compact: StaticImageData;
  wide?: StaticImageData;
  alt: string;
};
const photos = {
  islands: {
    main: islands,
    compact: islandsCompact,
    wide: islandsWide,
    alt: "Turquoise water between the limestone cliffs of Maya Bay",
  },
  mountains: {
    main: mountains,
    compact: mountainsCompact,
    wide: mountainsWide,
    alt: "The Matterhorn against a blue sky",
  },
  valley: {
    main: valley,
    compact: valleyCompact,
    wide: valleyWide,
    alt: "Balloons over Cappadocia at sunrise",
  },
  bali: {
    main: bali,
    compact: baliCompact,
    alt: "The lakeside temple of Ulun Danu Beratan in Bali",
  },
  jaipur: {
    main: jaipur,
    compact: jaipurCompact,
    alt: "The pink arches of Hawa Mahal in Jaipur",
  },
  switzerland: {
    main: switzerland,
    compact: switzerlandCompact,
    alt: "The Matterhorn reflected in an alpine lake",
  },
  dubai: {
    main: dubai,
    compact: dubaiCompact,
    alt: "The Burj Khalifa at sunset in Dubai",
  },
  thailand: {
    main: thailand,
    compact: thailandCompact,
    alt: "A long-tail boat in the shallows of Krabi",
  },
  cappadocia: {
    main: cappadocia,
    compact: cappadociaCompact,
    alt: "Hot air balloons over the valleys of Cappadocia",
  },
  krabi: {
    main: krabi,
    compact: krabiCompact,
    alt: "Sunset on Railay Beach in Krabi",
  },
  temple: {
    main: temple,
    compact: templeCompact,
    alt: "A temple in morning mist on a lake in Bali",
  },
  alpine: {
    main: alpine,
    compact: alpineCompact,
    alt: "Sunlight on the cliffs of Lauterbrunnen",
  },
  ...countryPhotos,
  ...israelPhotos,
} satisfies Record<string, Photo>;
export type Photograph = keyof typeof photos;
export function isPhotograph(key: string): key is Photograph {
  return Object.hasOwn(photos, key);
}
export function photoSource(name: Photograph) {
  const { main } = photos[name] as Photo;
  return { url: main.src, width: main.width, height: main.height };
}

export function Photo({
  name,
  detail = false,
  lazy = false,
  priority,
  decorative = false,
  sizes = "(max-width:479px) 92vw, (max-width:1023px) 46vw, (max-width:1440px) 31vw, 408px",
}: {
  name: Photograph;
  detail?: boolean;
  lazy?: boolean;
  priority?: boolean;
  decorative?: boolean;
  sizes?: string;
}) {
  const { main, compact, wide, alt }: Photo = photos[name];
  const eager = priority ?? (!lazy && Boolean(wide || detail));
  const loadingEager = priority === false || eager;
  return (
    <picture>
      {wide ? (
        <>
          <source media="(max-width: 639px)" srcSet={compact.src} />
          <source media="(max-width: 1600px)" srcSet={wide.src} />
        </>
      ) : (
        !detail && (
          <source
            srcSet={`${compact.src} ${compact.width}w, ${main.src} ${main.width}w`}
            sizes={sizes}
          />
        )
      )}
      <img
        src={main.src}
        width={main.width}
        height={main.height}
        loading={loadingEager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "low"}
        alt={decorative ? "" : alt}
        draggable={false}
      />
    </picture>
  );
}
