import type { GalleryPhoto } from "./model";

export function PhotoCredit({
  photo,
  className,
}: {
  photo: GalleryPhoto;
  className: string;
}) {
  const text = [photo.creator, photo.licence].filter(Boolean).join(", ");
  const link = photo.source.startsWith("https://");
  if (!text && !link) return null;
  return (
    <span className={className}>
      {text && `Photo: ${text}`}
      {text && link && ". "}
      {link && (
        <a href={photo.source} rel="noopener noreferrer" target="_blank">
          Photo source
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </span>
  );
}
