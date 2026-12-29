import "server-only";
import routeCredits from "./route-credits.json";
import credits from "./photo-credits.json";

type Credit = (typeof credits)[keyof typeof credits];
const byKey: Readonly<Record<string, Credit>> = { ...credits, ...routeCredits };

export function PhotoCredits({ photos }: { photos: { key: string }[] }) {
  const items = photos.flatMap(({ key }) => {
    const item = Object.hasOwn(byKey, key) ? byKey[key] : undefined;
    return item ? [item] : [];
  });
  if (!items.length) return null;

  return (
    <details className="gallery-credits">
      <summary>Photo credits</summary>
      <ol>
        {items.map((item) => (
          <li key={item.source}>
            <a href={item.source} rel="noreferrer" target="_blank">
              {item.title}
            </a>
            {" by "}
            {item.creator}
            {" / "}
            <a href={item.terms} rel="noreferrer" target="_blank">
              {item.licence}
            </a>
          </li>
        ))}
      </ol>
      <p>
        Photos have been cropped, resized and converted to WebP. Adaptations of
        ShareAlike photos use the same licence as the original.
      </p>
    </details>
  );
}
