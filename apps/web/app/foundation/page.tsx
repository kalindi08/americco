import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@fontsource-variable/newsreader/standard.css";
import { Button } from "@/components/ui/button";
import { Coast } from "@/components/coast";
import { Brand } from "@/features/home/brand";
import { readStatus } from "@/lib/api/status";

async function ConnectionStatus() {
  const status = await readStatus();
  return (
    <>
      <div role="status" className="min-h-28">
        <p
          className={`flex items-center gap-2 font-medium ${status ? "text-success" : "text-error"}`}
        >
          <span
            className="size-2.5 rounded-full bg-current"
            aria-hidden="true"
          />
          {status ? "API connected" : "API unavailable"}
        </p>
        <p className="mt-2 max-w-sm text-base leading-relaxed text-muted-foreground">
          {status
            ? status.partner.source === "development_mock"
              ? "FastMyTrip is in mock mode. Bookings and payments are disabled."
              : "FastMyTrip is disabled. Bookings and payments are unavailable."
            : "Start the local API and check the connection again. Bookings are disabled."}
        </p>
      </div>
      <form action="/foundation" method="get" className="mt-4">
        <Button type="submit" className="w-full sm:w-fit">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7" />
          </svg>
          Check again
        </Button>
      </form>
    </>
  );
}

export default async function Preview() {
  await connection();
  if (process.env.APP_ENV === "production") notFound();
  return (
    <div className="container-page flex min-h-svh flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-border py-5 sm:py-7">
        <Brand />
        <span className="text-right text-sm font-medium text-muted-foreground">
          Local build
        </span>
      </header>
      <main className="my-auto grid items-center gap-8 py-8 md:grid-cols-[.9fr_1.1fr] md:gap-10 md:py-16 lg:gap-16">
        <div className="lg:pl-6">
          <h1 className="mb-6 font-editorial text-hero leading-[1.07] font-normal tracking-[-.02em] text-balance text-primary md:mb-8">
            Storefront preview
          </h1>
          <Suspense
            fallback={
              <p role="status" className="min-h-44">
                Checking the local API…
              </p>
            }
          >
            <ConnectionStatus />
          </Suspense>
        </div>
        <Coast />
      </main>
    </div>
  );
}
