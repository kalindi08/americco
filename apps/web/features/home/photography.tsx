import nishat from "./photos/packages/nishat.webp";
import nishatCard from "./photos/packages/nishat-card.webp";
import gulmarg from "./photos/packages/gulmarg.webp";
import gulmargCard from "./photos/packages/gulmarg-card.webp";
import pahalgam from "./photos/packages/pahalgam.webp";
import pahalgamCard from "./photos/packages/pahalgam-card.webp";
import betaab from "./photos/packages/betaab.webp";
import betaabCard from "./photos/packages/betaab-card.webp";
import aru from "./photos/packages/aru.webp";
import aruCard from "./photos/packages/aru-card.webp";
import skyline from "./photos/packages/skyline.webp";
import skylineCard from "./photos/packages/skyline-card.webp";
import deeksha from "./photos/packages/deeksha.webp";
import deekshaCard from "./photos/packages/deeksha-card.webp";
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
import { packagePhotos } from "./package-photos";
import museum from "./photos/packages/israel-museum.webp";
import museumCard from "./photos/packages/israel-museum-card.webp";
import einGedi from "./photos/packages/israel-ein-gedi.webp";
import einGediCard from "./photos/packages/israel-ein-gedi-card.webp";
import jerusalemCover from "./photos/packages/americco-jerusalem.webp";
import jerusalemCard from "./photos/packages/americco-jerusalem-card.webp";
import petraCover from "./photos/packages/americco-petra.webp";
import petraCard from "./photos/packages/americco-petra-card.webp";
import gizaCover from "./photos/packages/americco-giza.webp";
import gizaCard from "./photos/packages/americco-giza-card.webp";
import kodai from "./photos/packages/india-kodaikanal.webp";
import kodaiCard from "./photos/packages/india-kodaikanal-card.webp";
import { bulkPhotos } from "./bulk-photos";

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
  ...packagePhotos,
  deeksha: {
    main: deeksha,
    compact: deekshaCard,
    alt: "Deekshabhoomi in Nagpur",
  },
  skyline: {
    main: skyline,
    compact: skylineCard,
    alt: "Sunset over Ho Chi Minh City",
  },
  aru: { main: aru, compact: aruCard, alt: "Aru Valley near Pahalgam" },
  betaab: {
    main: betaab,
    compact: betaabCard,
    alt: "Betaab Valley in Kashmir",
  },
  pahalgam: {
    main: pahalgam,
    compact: pahalgamCard,
    alt: "Lidder Valley near Pahalgam",
  },
  gulmarg: { main: gulmarg, compact: gulmargCard, alt: "Meadows of Gulmarg" },
  nishat: { main: nishat, compact: nishatCard, alt: "Nishat Bagh in Srinagar" },
  "india-kodaikanal": {
    main: kodai,
    compact: kodaiCard,
    alt: "Kodaikanal Lake in Tamil Nadu",
  },
  "israel-museum": {
    main: museum,
    compact: museumCard,
    alt: "The Shrine of the Book at the Israel Museum in Jerusalem",
  },
  "israel-ein-gedi": {
    main: einGedi,
    compact: einGediCard,
    alt: "David Waterfall in the Ein Gedi nature reserve",
  },
  "americco-jerusalem": {
    main: jerusalemCover,
    compact: jerusalemCard,
    alt: "The Dome of the Rock and the Old City of Jerusalem at dusk",
  },
  "americco-petra": {
    main: petraCover,
    compact: petraCard,
    alt: "The Monastery at Petra, Jordan",
  },
  "americco-giza": {
    main: gizaCover,
    compact: gizaCard,
    alt: "The Great Sphinx and a pyramid at Giza",
  },
  ...bulkPhotos,
} satisfies Record<string, Photo>;
export type Photograph = keyof typeof photos;
export function isPhotograph(key: string): key is Photograph {
  return Object.hasOwn(photos, key);
}
export function photoAlt(name: Photograph) {
  return (photos[name] as Photo).alt;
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
