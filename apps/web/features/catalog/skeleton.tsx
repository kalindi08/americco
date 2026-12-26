export function Skeleton({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      aria-hidden={label ? undefined : true}
    >
      {label}
    </span>
  );
}

export function CardGridSkeleton({
  count = 6,
  label = "Loading cards",
  announce = true,
}: {
  count?: number;
  label?: string;
  announce?: boolean;
}) {
  return (
    <div
      className="skeleton-grid"
      role={announce ? "status" : undefined}
      aria-label={announce ? label : undefined}
      aria-hidden={announce ? undefined : true}
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="skeleton-card package-skeleton">
          <Skeleton className="skeleton-photo" />
          <Skeleton className="skeleton-line short" />
          <Skeleton className="skeleton-line" />
          <Skeleton className="skeleton-line medium" />
          <Skeleton className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton({ label = "Loading page" }: { label?: string }) {
  return (
    <div
      className="skeleton-detail holiday-detail-skeleton"
      role="status"
      aria-label={label}
    >
      <div className="container-page skeleton-hero">
        <div>
          <Skeleton className="skeleton-line short" />
          <Skeleton className="skeleton-title" />
          <Skeleton className="skeleton-line" />
          <Skeleton className="skeleton-line medium" />
        </div>
        <Skeleton className="skeleton-photo detail" />
      </div>
      <div className="container-page catalog-body detail-layout">
        <div>
          <Skeleton className="skeleton-photo detail holiday-gallery-skeleton" />
          <div className="holiday-section-skeleton">
            <Skeleton className="skeleton-line short" />
            <Skeleton className="skeleton-line" />
            <Skeleton className="skeleton-line medium" />
          </div>
          <div className="holiday-itinerary-skeleton">
            <Skeleton className="skeleton-line short" />
            <Skeleton className="skeleton-line" />
            <Skeleton className="skeleton-line" />
            <Skeleton className="skeleton-line medium" />
          </div>
        </div>
        <div className="holiday-enquiry-skeleton">
          <Skeleton className="skeleton-line short" />
          <Skeleton className="skeleton-line" />
          <Skeleton className="skeleton-line medium" />
          <Skeleton className="skeleton-line" />
        </div>
      </div>
    </div>
  );
}
