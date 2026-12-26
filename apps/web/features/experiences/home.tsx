import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { experiences } from "./catalog";
import { ExperienceCarousel } from "./carousel";

export function HomeExperiences() {
  return (
    <section
      className="experience-band"
      aria-labelledby="explore-by-experience"
    >
      <div className="container-page">
        <div className="section-heading">
          <div>
            <h2 id="explore-by-experience" tabIndex={-1}>
              Explore by experience
            </h2>
            <p className="collection-copy">
              Choose a travel feeling. Published packages appear only when the
              catalogue already supports that experience.
            </p>
          </div>
          <Link href="/experiences" prefetch={false} className="text-action">
            View all experiences
            <ArrowRight size={18} />
          </Link>
        </div>
        <ExperienceCarousel items={experiences} />
      </div>
    </section>
  );
}

export function HomeExperiencesSkeleton() {
  return (
    <section className="experience-band" aria-hidden="true">
      <div className="container-page">
        <h2>Explore by experience</h2>
      </div>
    </section>
  );
}
