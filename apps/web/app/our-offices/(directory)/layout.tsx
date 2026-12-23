import type { ReactNode } from "react";
import { Shell } from "@/features/destinations/shell";
import "../../home.css";
import "../../catalog.css";
import "../../destinations.css";

export default function OfficesLayout({ children }: { children: ReactNode }) {
  return <Shell skip="Skip to offices">{children}</Shell>;
}
