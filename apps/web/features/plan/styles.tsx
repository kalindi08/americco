import {
  ArrowRight,
  Building2,
  Church,
  Landmark,
  Mountain,
  Palmtree,
  PawPrint,
} from "lucide-react";
import { PhotoCredits } from "@/features/catalog/photo-credits";
import { Photo } from "@/features/home/photography";
import { TripLink } from "./trip-dialog";

const styles = [
  ["Beach", Palmtree, "mauritius-beach", "/holidays?style=beach"],
  ["Mountains", Mountain, "switzerland", "/holidays?style=mountains"],
  ["Culture", Landmark, "jaipur", "/holidays?style=culture"],
  ["City", Building2, "singapore", "/holidays?style=city"],
  ["Pilgrimage", Church, "india-amritsar", "/packages/pilgrimage"],
  ["Wildlife", PawPrint, "india-kanha", "/experiences/wildlife"],
] as const;

// Render only these six credits on the server, keeping the licence ledger out of the browser bundle.
export function PlanStyles() {
  return (
    <>
      <ul className="trip-styles">
        {styles.map(([label, Icon, photo, href]) => (
          <li key={label}>
            <TripLink href={href}>
              <Photo
                name={photo}
                decorative
                priority={false}
                sizes="(max-width: 619px) 46vw, 255px"
              />
              <span>
                <Icon aria-hidden="true" />
                {label}
                <ArrowRight aria-hidden="true" />
              </span>
            </TripLink>
          </li>
        ))}
      </ul>
      <PhotoCredits photos={styles.map(([, , key]) => ({ key }))} />
    </>
  );
}
