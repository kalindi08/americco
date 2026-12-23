import type { ReactNode } from "react";
import { Shell } from "@/features/destinations/shell";
import "../../home.css";
import "../../catalog.css";
import "../../destinations.css";

export default function CountryLayout({ children }: { children: ReactNode }) {
  return <Shell current="/destinations">{children}</Shell>;
}
