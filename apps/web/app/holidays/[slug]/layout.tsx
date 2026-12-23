import type { ReactNode } from "react";
import { PageHeader } from "@/features/catalog/page-header";
import { SiteFooter } from "@/features/home/footer";
import "../../home.css";
import "../../catalog.css";

export default function HolidayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="homepage catalog-page">
      <a className="skip-link" href="#details">
        Skip to details
      </a>
      <PageHeader current="/holidays" />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
