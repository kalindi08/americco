import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { RouteLoading } from "@/features/catalog/route-loading";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Preview | Americco Holidays",
  description: "Development connection check for Americco Holidays.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Suspense fallback={null}>
          <RouteLoading />
        </Suspense>
      </body>
    </html>
  );
}
