"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/features/catalog/page-header";
import { fallbackFooterNav } from "@/features/footer/nav";
import { FooterView } from "@/features/footer/view";
import "./home.css";
import "./catalog.css";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="homepage catalog-page">
      <PageHeader />
      <main>
        <div className="page-band">
          <div className="container-page">
            <h1>This page could not be loaded</h1>
            <p className="lede">
              Something went wrong while loading this content. You can try
              again, or return to the homepage.
            </p>
          </div>
        </div>
        <div className="container-page catalog-body">
          <div className="recovery-panel" role="alert">
            <p>The rest of the site is still available from these pages.</p>
            <div className="recovery-actions">
              <button type="button" className="quote-primary" onClick={reset}>
                Try again <ArrowRight size={18} />
              </button>
              <Link href="/" prefetch={false} className="text-action">
                Go to the homepage <ArrowRight size={18} />
              </Link>
              <Link href="/help" prefetch={false} className="text-action">
                Open help <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <FooterView nav={fallbackFooterNav()} newsletter={false} />
    </div>
  );
}
