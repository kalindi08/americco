"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { hideFooterCta, hideMarketingFooter } from "./nav";

export function FooterVisibility({
  children,
  cta,
}: {
  children: ReactNode;
  cta?: ReactNode;
}) {
  const path = usePathname() ?? "/";
  if (hideMarketingFooter(path)) return null;
  return (
    <>
      {cta && !hideFooterCta(path) ? cta : null}
      {children}
    </>
  );
}
