import type { StaticImageData } from "next/image";
import jerusalem from "./photos/israel/israel-jerusalem.webp";
import jerusalemCard from "./photos/israel/israel-jerusalem-card.webp";
import telAviv from "./photos/israel/israel-tel-aviv.webp";
import telAvivCard from "./photos/israel/israel-tel-aviv-card.webp";
import haifa from "./photos/israel/israel-haifa.webp";
import haifaCard from "./photos/israel/israel-haifa-card.webp";
import eilat from "./photos/israel/israel-eilat.webp";
import eilatCard from "./photos/israel/israel-eilat-card.webp";
import nazareth from "./photos/israel/israel-nazareth.webp";
import nazarethCard from "./photos/israel/israel-nazareth-card.webp";
import deadSea from "./photos/israel/israel-dead-sea.webp";
import deadSeaCard from "./photos/israel/israel-dead-sea-card.webp";
import masada from "./photos/israel/israel-masada.webp";
import masadaCard from "./photos/israel/israel-masada-card.webp";
import acre from "./photos/israel/israel-acre.webp";
import acreCard from "./photos/israel/israel-acre-card.webp";
import caesarea from "./photos/israel/israel-caesarea.webp";
import caesareaCard from "./photos/israel/israel-caesarea-card.webp";

type Photo = {
  main: StaticImageData;
  compact: StaticImageData;
  alt: string;
};

export const israelPhotos = {
  "israel-jerusalem": {
    main: jerusalem,
    compact: jerusalemCard,
    alt: "Old city walls and the Tower of David in Jerusalem",
  },
  "israel-tel-aviv": {
    main: telAviv,
    compact: telAvivCard,
    alt: "Tel Aviv beach and skyline on the Mediterranean coast",
  },
  "israel-haifa": {
    main: haifa,
    compact: haifaCard,
    alt: "Bahai gardens looking down over Haifa and the harbour",
  },
  "israel-eilat": {
    main: eilat,
    compact: eilatCard,
    alt: "The Red Sea shore and mountains behind Eilat",
  },
  "israel-nazareth": {
    main: nazareth,
    compact: nazarethCard,
    alt: "The Basilica of the Annunciation in Nazareth",
  },
  "israel-dead-sea": {
    main: deadSea,
    compact: deadSeaCard,
    alt: "The Dead Sea seen from the Judean desert",
  },
  "israel-masada": {
    main: masada,
    compact: masadaCard,
    alt: "The plateau of Masada above the Judean desert",
  },
  "israel-acre": {
    main: acre,
    compact: acreCard,
    alt: "The old harbour of Acre",
  },
  "israel-caesarea": {
    main: caesarea,
    compact: caesareaCard,
    alt: "The remains at Caesarea",
  },
} satisfies Record<string, Photo>;

export const israelCredits = {
  "israel-jerusalem": {
    creator: "Pudelek",
    licence: "CC BY-SA 4.0, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/89476402",
  },
  "israel-tel-aviv": {
    creator: "ענת פרנק גורלי",
    licence: "CC BY 2.5, Wikimedia Commons",
    source:
      "https://commons.wikimedia.org/wiki/Special:Redirect/page/143804129",
  },
  "israel-haifa": {
    creator: "Benjamin007",
    licence: "CC BY-SA 3.0, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/35503171",
  },
  "israel-eilat": {
    creator: "Chris Yunker",
    licence: "CC BY-SA 2.0, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/34719694",
  },
  "israel-nazareth": {
    creator: "Dan Lundberg",
    licence: "CC BY-SA 2.0, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/35424145",
  },
  "israel-dead-sea": {
    creator: "Boaz Dolev",
    licence: "CC BY 2.5, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/33362598",
  },
  "israel-masada": {
    creator: "Mark87 at English Wikipedia",
    licence: "Public domain, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/1991148",
  },
  "israel-acre": {
    creator: "Orrling",
    licence: "CC BY-SA 3.0, Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/Special:Redirect/page/29323505",
  },
  "israel-caesarea": {
    creator: "Marwan hamad",
    licence: "CC BY-SA 4.0, Wikimedia Commons",
    source:
      "https://commons.wikimedia.org/wiki/Special:Redirect/page/176388921",
  },
} as const;
