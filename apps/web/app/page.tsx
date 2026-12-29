import { PlanStyles } from "@/features/plan/styles";
import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import {
  DestinationSections,
  loadFeaturedCountries,
} from "@/features/destinations/home";
import {
  HomeCollections,
  HomeCollectionsSkeleton,
} from "@/features/catalog/home-collections";
import {
  HomeExperiences,
  HomeExperiencesSkeleton,
} from "@/features/experiences/home";
import { Brand } from "@/features/home/brand";
import { Explorer } from "@/features/home/explorer";
import { HomeIntro } from "@/features/home/home-intro";
import { SiteFooter } from "@/features/home/footer";

import { listPackages, previewItems } from "@/lib/api/catalog";
import "./home.css";
import "./destinations.css";
import "./catalog.css";
import "./collections.css";
import "./experiences.css";

export const metadata = {
  title: "Plan flights and holidays | Americco Holidays — Design preview",
  description:
    "Review a flight plan or explore sample holidays in the Americco Holidays preview. No live fares or bookings.",
};

const guide = [
  [
    "Where should I start?",
    "Choose Flights to plan a route and review your dates, or Holidays to find a sample itinerary by destination, travel style and duration. You can switch tabs without losing your edits.",
  ],
  [
    "How do I compare holidays?",
    "Use the heart to build a shortlist, then open Saved. Select an itinerary to see its suggested route and duration. The list clears when you leave or refresh the page.",
  ],
  [
    "Can I book these trips?",
    "These are sample itineraries. Booking and payment are disabled in this preview. The proposed booking flow would take you to FastMyTrip after you review your trip.",
  ],
];

export default async function Home() {
  await connection();
  const requestHeaders = await headers();
  const nonce = requestHeaders
    .get("content-security-policy")
    ?.match(/'nonce-([^']+)'/)?.[1];
  const today = new Date().toISOString().slice(0, 10);
  const [featuredCountries, israelPackages, catalogue] = await Promise.all([
    loadFeaturedCountries(),
    listPackages({ country: "israel", style: "", length: "", page: 1 }, 6),
    previewItems(),
  ]);
  return (
    <div id="home" className="homepage" tabIndex={-1}>
      {requestHeaders.get("sec-fetch-site") !== "same-origin" && (
        <HomeIntro nonce={nonce} />
      )}
      <Explorer
        planStyles={<PlanStyles />}
        brand={<Brand />}
        plannerPlaces={catalogue?.map(({ destination, categories, photo }) => ({
          name: destination.name,
          country: destination.country,
          categories,
          photo: photo?.key,
        }))}
        samplePackages={catalogue?.filter((item) => item.source === "sample")}
        holidayCountries={
          catalogue
            ? Object.fromEntries(
                catalogue.map(({ destination }) => [
                  destination.country,
                  destination.path.split("/")[2] ?? "",
                ]),
              )
            : undefined
        }
        today={today}
        enquiries={process.env.ENQUIRIES === "enabled"}
        details
        featuredCountries={featuredCountries}
        israelPackages={
          israelPackages.state === "ok" ? israelPackages.data.items : []
        }
        collections={
          <>
            <Suspense fallback={<HomeCollectionsSkeleton />}>
              <HomeCollections />
            </Suspense>
            <Suspense fallback={<HomeExperiencesSkeleton />}>
              <HomeExperiences />
            </Suspense>
          </>
        }
      />
      <Suspense fallback={null}>
        <DestinationSections />
      </Suspense>
      <section className="guide" aria-labelledby="guide">
        <div className="container-page">
          <h2 id="guide" tabIndex={-1}>
            Travel guide
          </h2>
          <div>
            {guide.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={18} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter home />
    </div>
  );
}
