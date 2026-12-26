import type { PackageSummary } from "./model";
import { PackageCollectionCarousel } from "./package-collection-carousel";
import { TourPackageCard } from "./tour-package-card";

export function PackageCards({
  list,
  layout = "grid",
  label = "Holiday packages",
}: {
  list: PackageSummary[];
  layout?: "grid" | "carousel";
  label?: string;
}) {
  if (layout === "carousel")
    return <PackageCollectionCarousel list={list} label={label} />;
  return (
    <ul className="package-grid">
      {list.map((item, index) => (
        <li key={item.slug}>
          <TourPackageCard item={item} index={index} priority={index < 2} />
        </li>
      ))}
    </ul>
  );
}

export { TourPackageCard } from "./tour-package-card";
export { PackageCollectionCarousel } from "./package-collection-carousel";
