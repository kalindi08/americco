"""Export only display fields from validated research for the local storefront."""

import json
import re
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

from app.catalog.importer import RESEARCH, ObservationIn, PackageIn, read

ROOT = Path(__file__).resolve().parents[4]
OUTPUT = ROOT / "docs" / "audit" / "storefront-catalogue.json"
COUNTRIES = Path(__file__).resolve().parents[1] / "destinations" / "content.json"


# ECB euro foreign exchange reference rates. Snapshot for display only.
# https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html
FX_DATE = "2026-12-24"
PER_EURO = {
    "EUR": Decimal("1"),
    "USD": Decimal("1.0695"),
    "CAD": Decimal("1.5362"),
    "GBP": Decimal("0.83718"),
    "INR": Decimal("99.3505"),
}


def comparison(ref: ObservationIn) -> dict[str, object]:
    if ref.basis != "per_person":
        raise ValueError("A per-person reference is required")
    # All supported currencies use 100 minor units. Round only once to whole rupees.
    rupees = Decimal(ref.displayed_price_minor) * PER_EURO["INR"] / (100 * PER_EURO[ref.currency])
    return {
        "amount_minor": int(rupees.to_integral_value(rounding=ROUND_HALF_UP)) * 100,
        "currency": "INR",
        "basis": "per_person",
        "duration_days": ref.duration_days,
        "checked_at": ref.checked_at.date().isoformat(),
        "fx_date": FX_DATE if ref.currency != "INR" else None,
    }


def display_row(
    pkg: PackageIn, names: dict[str, str], alts: dict[str, str], extra: ObservationIn | None
) -> dict[str, object]:
    country = names[pkg.country]
    references = [ref for ref in pkg.market_observations if ref.basis == "per_person"]
    if extra:
        references.append(extra)
    references.sort(key=lambda item: abs((item.duration_days or 0) - pkg.duration_days))
    if not references:
        raise ValueError(f"No per-person reference for {pkg.slug}")
    # Never expose market URLs, supplier names, internal notes or approval controls.
    amounts = [comparison(ref) for ref in references]
    photos = [{"key": key, "alt": alts[key]} for key in pkg.photos]
    summary = {
        "slug": pkg.slug,
        "title": pkg.title,
        "destination": {
            "name": pkg.start_place or country,
            "country": country,
            "path": f"/destinations/{pkg.country}",
        },
        "duration_days": pkg.duration_days,
        "style": pkg.style,
        "stops": list(dict.fromkeys(stop.location for stop in pkg.itinerary if stop.location)),
        "photo": photos[0],
        "photos": photos,
        "inclusions": [],
        "price": None,
        "source": "research",
        "categories": pkg.categories,
        "featured": pkg.featured,
        "interests": pkg.interests,
        "indication": amounts[0],
    }
    overview = re.sub(
        r"\b(?:unpublished )?draft\b", "itinerary", pkg.short_description or pkg.title
    )
    days = [stop.model_dump(exclude={"meals", "accommodation"}) for stop in pkg.itinerary]
    return {
        "summary": summary,
        "detail": {
            "overview": overview,
            "itinerary": days,
            "highlights": pkg.highlights,
            "route": pkg.route,
            "duration_nights": pkg.duration_nights,
            "start_place": pkg.start_place,
            "end_place": pkg.end_place,
            "exclusions": pkg.exclusions,
            "references": amounts,
        },
    }


def main() -> None:
    catalog = read(RESEARCH)
    countries = json.loads(COUNTRIES.read_text(encoding="utf-8"))["countries"]
    names = {row["slug"]: row["name"] for row in countries}
    alts = {photo.key: photo.alt for photo in catalog.photos}
    source = Path(__file__).with_name("preview_comparisons.json")
    extra = {
        slug: ObservationIn.model_validate(value)
        for slug, value in json.loads(source.read_text(encoding="utf-8")).items()
    }
    rows = [
        display_row(package, names, alts, extra.pop(package.slug, None))
        for package in catalog.packages
    ]
    # Samples keep their API itinerary, gallery and published status.
    samples = {slug: comparison(ref) for slug, ref in extra.items()}
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT.with_suffix(".tmp")
    temporary.write_text(
        json.dumps({"rows": rows, "samples": samples}, ensure_ascii=False), encoding="utf-8"
    )
    temporary.replace(OUTPUT)
    print(f"Exported {len(rows)} local previews to {OUTPUT}")


if __name__ == "__main__":
    main()
