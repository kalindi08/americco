import Link from "next/link";

export function Unavailable({ retry }: { retry: string }) {
  return (
    <div className="catalog-notice" role="status">
      <p>Holiday information is temporarily unavailable</p>
      <Link href={retry} prefetch={false} className="text-action">
        Try again
      </Link>
    </div>
  );
}
