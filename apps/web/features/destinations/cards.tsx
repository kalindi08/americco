import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "../home/photography";
import { cardSummary, type Card } from "./model";

// Places without a reviewed photograph use the text layout, never a stand-in image.
export function PlaceCards({
  list,
  names = {},
  heading = "h3",
}: {
  list: Card[];
  names?: Record<string, string>;
  heading?: "h2" | "h3";
}) {
  const Title = heading;
  return (
    <ul className="place-grid">
      {list.map((place) => {
        const interests = place.categories
          .map((slug) => names[slug])
          .filter(Boolean);
        return (
          <li
            key={place.path}
            className="place-card"
            data-photo={place.photo ? "" : undefined}
          >
            <Link href={place.path} prefetch={false} className="place-link">
              {place.photo && (
                <span className="place-photo">
                  <Photo name={place.photo.key} lazy />
                </span>
              )}
              <span className="place-text">
                <span className="place-context">
                  {place.context}
                  {place.review && (
                    <span className="place-draft">
                      <span aria-hidden="true"> · </span>Draft
                    </span>
                  )}
                </span>
                <Title className="place-name">
                  {place.name}
                  <ArrowRight size={18} aria-hidden="true" />
                </Title>
                <span className="place-summary">{cardSummary(place)}</span>
                {interests.length > 0 && (
                  <span className="place-interests">
                    {interests.join(" · ")}
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
