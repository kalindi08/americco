import { CompanyHero } from "@/features/company/hero";
import { placeMetadata } from "@/features/destinations/seo";
import { Shell } from "@/features/destinations/shell";
import { UnsubscribeForm } from "@/features/footer/unsubscribe-form";
import "../../home.css";
import "../../catalog.css";
import "../../destinations.css";
import "@/features/form/forms.css";

export const metadata = placeMetadata({
  title: "Unsubscribe",
  description:
    "Unsubscribe from Americco Holidays destination notes using the code issued with your subscription.",
  path: "/newsletter/unsubscribe",
});

export default function UnsubscribePage() {
  return (
    <Shell skip="Skip to unsubscribe">
      <CompanyHero
        title="Unsubscribe"
        lede="Holiday updates stay optional. Use the code issued when the subscription was saved. No confirmation email is sent yet."
        photo="valley"
      />
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <UnsubscribeForm enabled={process.env.ENQUIRIES === "enabled"} />
      </div>
    </Shell>
  );
}
