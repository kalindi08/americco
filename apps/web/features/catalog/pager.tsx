import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pager({
  page,
  total,
  limit,
  href,
}: {
  page: number;
  total: number;
  limit: number;
  href: (page: number) => string;
}) {
  const last = Math.ceil(total / limit);
  if (last < 2 && page === 1) return null;
  if (page > last)
    return (
      <Link href={href(1)} className="text-action" prefetch={false}>
        Return to first page
      </Link>
    );
  const pages = Array.from({ length: last }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === last || Math.abs(n - page) <= 1,
  );
  return (
    <nav className="route-pager" aria-label="Pages">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          prefetch={false}
          aria-label="Previous page"
          rel="prev"
        >
          <ChevronLeft size={18} />
        </Link>
      )}
      <span className="pager-position">
        Page {page} of {last}
      </span>
      {pages.map((n, index) => (
        <span className="pager-slot" key={n}>
          {index > 0 && n - (pages[index - 1] ?? 0) > 1 && (
            <span aria-hidden="true">…</span>
          )}
          <Link
            href={href(n)}
            prefetch={false}
            aria-current={n === page ? "page" : undefined}
            aria-label={"Page " + n}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < last && (
        <Link
          href={href(page + 1)}
          prefetch={false}
          aria-label="Next page"
          rel="next"
        >
          <ChevronRight size={18} />
        </Link>
      )}
    </nav>
  );
}
