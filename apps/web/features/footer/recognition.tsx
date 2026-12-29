import {
  BrandLogoMarquee,
  type BrandLogoItem,
  type MembershipName,
} from "../marquee/brand-logo-marquee";

export type PublicAffiliation = {
  slug: string;
  organization_name: string;
  logo_path: string;
  alt_text: string;
  affiliation_type: string;
  public_url: string | null;
};

function toLogo(
  item: PublicAffiliation | MembershipName,
): BrandLogoItem | MembershipName {
  if ("organization_name" in item)
    return {
      id: item.slug,
      name: item.organization_name,
      src: item.logo_path,
      alt: item.alt_text,
      href:
        item.public_url && item.public_url.startsWith("https://")
          ? item.public_url
          : undefined,
    };
  return item;
}

export function FooterRecognition({
  items,
}: {
  items: Array<PublicAffiliation | MembershipName>;
}) {
  const logos = items.map(toLogo);
  if (!logos.length) return null;
  return (
    <section
      className="footer-recognition"
      aria-labelledby="footer-recognition"
    >
      <h2 id="footer-recognition">Travel affiliations</h2>
      <BrandLogoMarquee items={logos} label="Travel affiliations" />
    </section>
  );
}
