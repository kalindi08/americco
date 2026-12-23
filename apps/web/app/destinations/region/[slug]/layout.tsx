import type { ReactNode } from "react";
import { Shell } from "@/features/destinations/shell";
import "../../../home.css";
import "../../../catalog.css";
import "../../../destinations.css";

export default function RegionLayout({ children }: { children: ReactNode }) {
  return (
    <Shell skip="Skip to countries" current="/destinations">
      {children}
    </Shell>
  );
}
