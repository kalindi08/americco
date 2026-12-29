import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { RouteLoading } from "@/features/catalog/route-loading";
import { TravelDockHost } from "@/features/dock/host";
import { NavRestore } from "@/features/nav/restore";
import "@fontsource-variable/inter";
import "./globals.css";
import "@/features/motion/motion.css";
import "@/features/nav/nav.css";

export const metadata: Metadata = {
  title: "Preview | Americco Holidays",
  description: "Development connection check for Americco Holidays.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-app-env={
        process.env.APP_ENV === "production" ? "production" : "development"
      }
    >
      <body>
        {children}
        <Suspense fallback={null}>
          <RouteLoading />
        </Suspense>
        <Suspense fallback={null}>
          <TravelDockHost />
        </Suspense>
        <Suspense fallback={null}>
          <NavRestore />
        </Suspense>
      </body>
    </html>
  );
}
