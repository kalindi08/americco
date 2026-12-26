import { CardGridSkeleton } from "@/features/catalog/skeleton";

export default function Loading() {
  return (
    <>
      <div className="company-hero" aria-hidden="true">
        <div className="container-page company-hero-copy">
          <h1>Holiday packages</h1>
        </div>
      </div>
      <div id="results" tabIndex={-1} className="container-page catalog-body">
        <CardGridSkeleton label="Loading packages" />
      </div>
    </>
  );
}
