import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "@fontsource-variable/newsreader/standard.css";
import { PageHeader } from "@/features/catalog/page-header";
import { SiteFooter } from "@/features/home/footer";
import "./home.css";
import "./catalog.css";

export const metadata = { title: "Page not found | Americco Holidays" };

export default function NotFound() {
  return (
    <div className="homepage catalog-page">
      <PageHeader />
      <main>
        <div className="page-band">
          <div className="container-page">
            <h1>Page not found</h1>
            <p className="lede">
              This page isn’t available. It may have moved or never been
              published.
            </p>
          </div>
        </div>
        <div className="container-page catalog-body">
          <div className="recovery-panel">
            <p>
              Try a destination guide, a sample holiday, or a quote request.
            </p>
            <div className="recovery-actions">
              <Link
                href="/destinations"
                prefetch={false}
                className="quote-primary"
              >
                Browse destinations <ArrowRight size={18} />
              </Link>
              <Link href="/holidays" prefetch={false} className="text-action">
                Browse holiday packages <ArrowRight size={18} />
              </Link>
              <Link href="/customize" prefetch={false} className="text-action">
                Customize a holiday <ArrowRight size={18} />
              </Link>
              <Link href="/" prefetch={false} className="text-action">
                Go to the homepage
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
