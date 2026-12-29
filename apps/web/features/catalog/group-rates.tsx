import { Download } from "lucide-react";
import { brochureAmount, type GroupTour } from "./model";

export function GroupRates({ tour, slug }: { tour: GroupTour; slug: string }) {
  return (
    <div className="group-rates">
      <p>Americco group tour · Dates on request</p>
      <dl>
        <div>
          <dt>Adult</dt>
          <dd>{brochureAmount(tour.adultINR)}</dd>
        </div>
        <div>
          <dt>Child under 12</dt>
          <dd>{brochureAmount(tour.childINR)}</dd>
        </div>
      </dl>
      <p>
        Brochure rates in INR per person
        {tour.groupSize ? " for a group of " + tour.groupSize : ""}. Request a
        quote to confirm rates and departure.
      </p>
      <a
        className="group-brochure"
        href={"/holidays/" + slug + "/brochure"}
        download
      >
        <Download size={18} aria-hidden /> Download itinerary (PDF)
      </a>
    </div>
  );
}
