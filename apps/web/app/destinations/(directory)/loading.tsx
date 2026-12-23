import { CardGridSkeleton } from "@/features/catalog/skeleton";

export default function Loading() {
  return (
    <>
      <div className="company-hero" aria-hidden="true">
        <div className="container-page company-hero-copy">
          <h1>Destinations</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <CardGridSkeleton label="Loading destinations" />
      </div>
    </>
  );
}
