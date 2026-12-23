import { countryCredits } from "./country-credits";
import type { GalleryPhoto } from "./model";

function credited(photo: GalleryPhoto): GalleryPhoto {
  const local = countryCredits[photo.key];
  return local ? { ...photo, ...local } : photo;
}

export function PhotoCredit({
  photo,
  className,
}: {
  photo: GalleryPhoto;
  className: string;
}) {
  const shown = credited(photo);
  const text = [shown.creator, shown.licence].filter(Boolean).join(", ");
  const link = shown.source.startsWith("https://");
  if (!text && !link) return null;
  return (
    <span className={className}>
      {text && `Photo: ${text}`}
      {text && link && ". "}
      {link && (
        <a href={shown.source} rel="noopener noreferrer" target="_blank">
          Photo source
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </span>
  );
}
