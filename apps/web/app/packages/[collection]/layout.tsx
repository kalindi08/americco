import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isCollectionId } from "@/features/catalog/collections";
import { PageHeader } from "@/features/catalog/page-header";
import { SiteFooter } from "@/features/home/footer";
import "../../home.css";
import "../../catalog.css";
import "../../collections.css";

export default async function CollectionLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  if (!isCollectionId(collection)) notFound();
  return (
    <div className="homepage catalog-page">
      <a className="skip-link" href="#results">
        Skip to results
      </a>
      <PageHeader current="/holidays" />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
