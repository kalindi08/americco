import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo, type Photograph } from "../home/photography";
import { cardSummary, type Card } from "./model";
import { StaggerContainer } from "@/features/motion";

const cityPhotos: Record<string, Photograph> = {
  "/destinations/india/goa": "india-view-33",
  "/destinations/india/mumbai": "india-view-46",
  "/destinations/india/new-delhi": "india-view-8",
  "/destinations/india/rajasthan": "india-jaisalmer",
};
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
    <StaggerContainer as="ul" className="place-grid">
      {list.map((place) => {
        const photo = cityPhotos[place.path] ?? place.photo?.key;
        const interests = place.categories
          .map((slug) => names[slug])
          .filter(Boolean);
        return (
          <li
            key={place.path}
            className="place-card"
            data-photo={photo ? "" : undefined}
            data-restore-id={place.path}
          >
            <Link href={place.path} prefetch={false} className="place-link">
              {photo && (
                <span className="place-photo">
                  <Photo name={photo} lazy />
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
    </StaggerContainer>
  );
}
