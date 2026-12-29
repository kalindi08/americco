import { Suspense } from "react";
import { PlanAction } from "@/features/plan/plan-action";
import { connection } from "next/server";

import "@fontsource-variable/newsreader/standard.css";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/features/catalog/page-header";
import "../catalog.css";
import { SiteFooter } from "@/features/home/footer";
import { PhotoCredits } from "@/features/catalog/photo-credits";
import { airportPhoto } from "@/features/flights/flight-art";
import { Discovery } from "@/features/flights/discovery";
import { flightOptions } from "@/lib/api/flights";
import { previewFlight } from "./actions";
import "../home.css";
import "./flights.css";

export const metadata = {
  title: "Flight search | Americco Holidays",
  description: "Plan a flight route. No live fares, availability or bookings.",
};

async function SearchPanel({ to }: { to?: string }) {
  const options = await flightOptions();
  if (options === "disabled")
    return (
      <div className="flight-notice">
        <p role="status">
          Flight search isn&apos;t available yet. You can still plan a trip on
          the homepage.
        </p>
        <PlanAction href="/" className="mt-5" />
      </div>
    );
  if (!options)
    return (
      <div className="flight-notice">
        <p role="status">
          Flight search is temporarily unavailable. Please check your connection
          and try again.
        </p>
        <form action="/flights" method="get">
          <Button type="submit" className="mt-5">
            Try again
          </Button>
        </form>
      </div>
    );
  const photos = new Set(options.airports.map(airportPhoto));
  return (
    <>
      <Discovery options={options} previewAction={previewFlight} to={to} />
      <div className="container-page">
        <PhotoCredits
          photos={Array.from(photos).flatMap((key) => (key ? [{ key }] : []))}
        />
      </div>
    </>
  );
}

export default async function Flights({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const { to } = await searchParams;
  const destination =
    typeof to === "string" && /^[A-Z]{3}$/.test(to) ? to : undefined;
  return (
    <div className="homepage discovery-page">
      <a className="skip-link" href="#flight-details">
        Skip to flight search
      </a>
      <PageHeader current="/flights" />
      <main>
        <div className="discovery-body" id="flight-details" tabIndex={-1}>
          <Suspense
            fallback={
              <p role="status" className="flight-notice loading-flight">
                Loading sample airports…
              </p>
            }
          >
            <SearchPanel to={destination} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
