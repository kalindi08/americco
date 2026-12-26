import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PageHeader } from "@/features/catalog/page-header";
import { SiteFooter } from "@/features/home/footer";
import { getPackage } from "@/lib/api/catalog";
import "../../home.css";
import "../../catalog.css";

export default async function HolidayLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const result = await getPackage((await params).slug);
  if (result.state === "missing") notFound();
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
