"use client";

import { usePathname } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { showInteriorBack } from "./history";

export function BackHost() {
  const pathname = usePathname();
  if (!showInteriorBack(pathname)) return null;
  return (
    <div className="page-back-bar">
      <div className="container-page">
        <BackButton />
      </div>
    </div>
  );
}
