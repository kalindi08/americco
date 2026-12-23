import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function QuoteInvite({
  place,
  destination,
}: {
  place: string;
  destination?: string;
}) {
  const query = destination ? `?destination=${destination}` : "";
  return (
    <section className="quote-invite" aria-labelledby="quote-invite">
      <h2 id="quote-invite">Plan a holiday in {place}</h2>
      <p>
        No verified commercial package is published for this place yet. Request
        a quote or customize a holiday. Prices, hotels and availability are
        confirmed only after review.
      </p>
      <div className="quote-actions">
        <Link
          href={`/customize${query}`}
          prefetch={false}
          className="quote-primary"
        >
          Customize your holiday <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <Link
          href={`/contact${query}`}
          prefetch={false}
          className="text-action"
        >
          Request a quote <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
