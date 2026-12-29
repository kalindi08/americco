import type { StaticImageData } from "next/image";
import kerala from "./photos/packages/india-kerala.webp";
import keralaCard from "./photos/packages/india-kerala-card.webp";
import goa from "./photos/packages/india-goa.webp";
import goaCard from "./photos/packages/india-goa-card.webp";
import mumbai from "./photos/packages/india-mumbai.webp";
import mumbaiCard from "./photos/packages/india-mumbai-card.webp";
import kashmir from "./photos/packages/india-kashmir.webp";
import kashmirCard from "./photos/packages/india-kashmir-card.webp";
import varanasi from "./photos/packages/india-varanasi.webp";
import varanasiCard from "./photos/packages/india-varanasi-card.webp";
import udaipur from "./photos/packages/india-udaipur.webp";
import udaipurCard from "./photos/packages/india-udaipur-card.webp";
import jodhpur from "./photos/packages/india-jodhpur.webp";
import jodhpurCard from "./photos/packages/india-jodhpur-card.webp";
import rome from "./photos/packages/italy-rome.webp";
import romeCard from "./photos/packages/italy-rome-card.webp";
import athens from "./photos/packages/greece-athens.webp";
import athensCard from "./photos/packages/greece-athens-card.webp";
import newYork from "./photos/packages/united-states-new-york.webp";
import newYorkCard from "./photos/packages/united-states-new-york-card.webp";
import andaman from "./photos/packages/india-andaman.webp";
import andamanCard from "./photos/packages/india-andaman-card.webp";
import tamil from "./photos/packages/india-tamil.webp";
import tamilCard from "./photos/packages/india-tamil-card.webp";
import himalaya from "./photos/packages/india-himalaya.webp";
import himalayaCard from "./photos/packages/india-himalaya-card.webp";
import portLouis from "./photos/packages/mauritius-port-louis.webp";
import portLouisCard from "./photos/packages/mauritius-port-louis-card.webp";
import leMorne from "./photos/packages/mauritius-le-morne.webp";
import leMorneCard from "./photos/packages/mauritius-le-morne-card.webp";
import mauritiusBeach from "./photos/packages/mauritius-beach.webp";
import mauritiusBeachCard from "./photos/packages/mauritius-beach-card.webp";
import centralPark from "./photos/packages/united-states-central-park.webp";
import centralParkCard from "./photos/packages/united-states-central-park-card.webp";
import liberty from "./photos/packages/united-states-liberty.webp";
import libertyCard from "./photos/packages/united-states-liberty-card.webp";

type Photo = {
  main: StaticImageData;
  compact: StaticImageData;
  alt: string;
};

export const packagePhotos = {
  "india-kerala": {
    main: kerala,
    compact: keralaCard,
    alt: "A houseboat on the Kerala backwaters",
  },
  "india-goa": {
    main: goa,
    compact: goaCard,
    alt: "Palolem Beach in south Goa",
  },
  "india-mumbai": {
    main: mumbai,
    compact: mumbaiCard,
    alt: "The Gateway of India on Mumbai harbour",
  },
  "india-kashmir": {
    main: kashmir,
    compact: kashmirCard,
    alt: "Dal Lake in Kashmir",
  },
  "india-varanasi": {
    main: varanasi,
    compact: varanasiCard,
    alt: "Dashashwamedh Ghat on the Ganges in Varanasi",
  },
  "india-udaipur": {
    main: udaipur,
    compact: udaipurCard,
    alt: "Lake Pichola in Udaipur",
  },
  "india-jodhpur": {
    main: jodhpur,
    compact: jodhpurCard,
    alt: "Mehrangarh Fort above Jodhpur",
  },
  "italy-rome": {
    main: rome,
    compact: romeCard,
    alt: "The Colosseum in Rome",
  },
  "greece-athens": {
    main: athens,
    compact: athensCard,
    alt: "The Parthenon on the Acropolis of Athens",
  },
  "united-states-new-york": {
    main: newYork,
    compact: newYorkCard,
    alt: "The New York City skyline",
  },
  "india-andaman": {
    main: andaman,
    compact: andamanCard,
    alt: "Radhanagar Beach in the Andaman Islands",
  },
  "india-tamil": {
    main: tamil,
    compact: tamilCard,
    alt: "The Meenakshi Amman Temple in Madurai",
  },
  "india-himalaya": {
    main: himalaya,
    compact: himalayaCard,
    alt: "The hill town of Shimla",
  },
  "mauritius-port-louis": {
    main: portLouis,
    compact: portLouisCard,
    alt: "Port Louis, Mauritius",
  },
  "mauritius-le-morne": {
    main: leMorne,
    compact: leMorneCard,
    alt: "Le Morne Brabant in Mauritius",
  },
  "mauritius-beach": {
    main: mauritiusBeach,
    compact: mauritiusBeachCard,
    alt: "A beach in Mauritius",
  },
  "united-states-central-park": {
    main: centralPark,
    compact: centralParkCard,
    alt: "Central Park in New York City",
  },
  "united-states-liberty": {
    main: liberty,
    compact: libertyCard,
    alt: "The Statue of Liberty in New York harbour",
  },
} satisfies Record<string, Photo>;
