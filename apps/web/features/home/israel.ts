import type { Photograph } from "./photography";

export type IsraelPlace = {
  id: string;
  title: string;
  photo: Photograph;
  summary: string;
};

export const israelAdvisory = {
  source: "UK Foreign, Commonwealth & Development Office",
  href: "https://www.gov.uk/foreign-travel-advice/israel",
  checked: "23 December 2026",
  updated: "1 December 2026",
  note: "UK FCDO travel advice, still current on 23 December 2026, advises against travel to some parts of Israel and Palestine and warns that regional conditions can change quickly. Read the official advice before you travel.",
};

export const israelEntry = {
  source: "UK Foreign, Commonwealth & Development Office",
  href: "https://www.gov.uk/foreign-travel-advice/israel/entry-requirements",
  checked: "23 December 2026",
  note: "For British citizen passport holders, FCDO says a tourist visit needs a passport valid for at least 90 days after arrival and an Electronic Travel Authorisation. Other passports follow their own official rules.",
};

export const israelPlaces: IsraelPlace[] = [
  {
    id: "jerusalem",
    title: "Jerusalem",
    photo: "israel-jerusalem",
    summary:
      "Jerusalem is the capital of Israel. The old city walls remain one of the best-known views of the city.",
  },
  {
    id: "tel-aviv",
    title: "Tel Aviv",
    photo: "israel-tel-aviv",
    summary:
      "Tel Aviv sits on Israel’s Mediterranean coast. Ben Gurion airport is the main international gateway named in current UK travel advice.",
  },
  {
    id: "haifa",
    title: "Haifa",
    photo: "israel-haifa",
    summary:
      "Haifa is a northern port city. The Baháʼí gardens are the view most often photographed there.",
  },
  {
    id: "eilat",
    title: "Eilat",
    photo: "israel-eilat",
    summary:
      "Eilat is Israel’s Red Sea resort at the southern tip of the country, near the Taba crossing into Egypt.",
  },
  {
    id: "nazareth",
    title: "Nazareth",
    photo: "israel-nazareth",
    summary:
      "Nazareth is a city in northern Israel. Travel notes for the north remain subject to current official advice.",
  },
  {
    id: "dead-sea",
    title: "Dead Sea",
    photo: "israel-dead-sea",
    summary:
      "The Dead Sea lies on Israel’s eastern edge. Ein Bokek is one of the shore areas used for visits.",
  },
];
