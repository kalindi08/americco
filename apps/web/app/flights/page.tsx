import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft, MapPin } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { Button } from "@/components/ui/button";
import { Brand } from "@/features/home/brand";
import { SiteFooter } from "@/features/home/footer";
import { Photo } from "@/features/home/photography";
import { Discovery } from "@/features/flights/discovery";
import { flightOptions } from "@/lib/api/flights";
import { previewFlight } from "./actions";
import "../home.css";
import "./flights.css";

export const metadata = {
  title: "Flight search | Americco Holidays — Development preview",
  description:
    "Explore sample flight routes locally. No live fares, availability or bookings.",
};

async function SearchPanel({ to }: { to?: string }) {
  const options = await flightOptions();
  if (!options || options === "disabled")
    return (
      <div className="flight-notice">
        <p role="status">
          {options === "disabled"
            ? "Sample flight search is disabled. You can still plan a trip on the homepage."
            : "Flight search is temporarily unavailable. Please check your connection and try again."}
        </p>
        <form action="/flights" method="get">
          <Button type="submit" className="mt-5">
            Try again
          </Button>
        </form>
      </div>
    );
  return <Discovery options={options} previewAction={previewFlight} to={to} />;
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
      <header className="site-header">
        <div className="container-page header-inner">
          <Link href="/" prefetch={false}>
            <Brand />
          </Link>
          <Link href="/" prefetch={false} className="saved-link">
            <ArrowLeft size={18} /> Trip planner
          </Link>
        </div>
      </header>
      <main>
        <div className="discovery-banner">
          <div className="cover-photo">
            <Photo name="valley" />
          </div>
          <div className="container-page hero-top">
            <div className="hero-copy">
              <h1>Find a flight</h1>
              <p>
                Development preview
                <br />
                Sample routes only. No live fares or bookings.
              </p>
            </div>
            <p className="location">
              <MapPin size={16} /> Cappadocia, Türkiye
            </p>
          </div>
        </div>
        <div
          className="container-page discovery-body"
          id="flight-details"
          tabIndex={-1}
        >
          <Suspense
            fallback={
              <p role="status" className="flight-notice">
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
