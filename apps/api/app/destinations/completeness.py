"""Country content-completeness report for editorial review."""

from __future__ import annotations

import json
from pathlib import Path

from app.catalog import importer as catalog_import
from app.destinations.coverage import HOLIDAY_EXCLUSIONS
from app.destinations.importer import CountryIn, read

REPORT = Path(__file__).resolve().parents[4] / "docs" / "reports" / "destination-completeness.md"


def missing(country: CountryIn) -> list[str]:
    gaps: list[str] = []
    if country.summary.startswith("ISO reference facts") or country.summary.endswith(
        "Travel notes remain in draft."
    ):
        gaps.append("editorial overview")
    if not country.introduction:
        gaps.append("introduction")
    if not country.capital:
        gaps.append("capital")
    if not country.currencies:
        gaps.append("currency")
    if not country.languages:
        gaps.append("languages")
    if not country.time_zones:
        gaps.append("time zones")
    if not country.cities:
        gaps.append("cities")
    if not any(city.attractions for city in country.cities):
        gaps.append("attractions")
    if not country.photo:
        gaps.append("photo")
    if not country.gallery:
        gaps.append("gallery")
    if not country.airports and not any(city.airports for city in country.cities):
        gaps.append("airports")
    if not country.categories:
        gaps.append("interests")
    gaps.append("best time to visit")
    gaps.append("culture and cuisine")
    gaps.append("official travel resources")
    gaps.append("suggested itineraries")
    gaps.append("FAQs")
    gaps.append("nationality-specific visa advice")
    return gaps


def main() -> None:
    data = read()
    packages = {item.country for item in catalog_import.read().packages}
    rows = []
    incomplete = 0
    photos = 0
    cities = 0
    for country in data.countries:
        gaps = missing(country)
        if gaps:
            incomplete += 1
        if country.photo:
            photos += 1
        if country.cities:
            cities += 1
        rows.append((country, gaps, country.slug in packages))
    lines = [
        "# Destination coverage and completeness",
        "",
        f"Checked on {data.checked_on}. Catalogue status remains `{data.status}`.",
        "",
        f"- Supported holiday countries: **{len(data.countries)}**",
        f"- Holiday-package exclusions: **{', '.join(sorted(HOLIDAY_EXCLUSIONS))}**",
        f"- Countries missing at least one editorial field: **{incomplete}**",
        f"- Countries with a licensed photograph: **{photos}**",
        f"- Countries with at least one city: **{cities}**",
        f"- Countries with a labelled sample holiday: **{len(packages)}**",
        "",
        "ISO facts come from the maintained country dataset and IANA time zones.",
        "Editorial summaries, cities, attractions, photography, best-time notes,",
        "culture, itineraries, FAQs, official travel resources, visa advice and",
        "office contacts stay incomplete until an editor verifies them.",
        "",
        "| Country | ISO | Photo | Cities | Attractions | Sample holiday | Missing |",
        "| --- | --- | --- | ---: | ---: | --- | --- |",
    ]
    for country, gaps, packaged in rows:
        attractions = sum(len(city.attractions) for city in country.cities)
        lines.append(
            (
                "| {name} | {iso} | {photo} | {cities} | {attractions} | {holiday} | {missing} |"
            ).format(
                name=country.name,
                iso=country.iso2,
                photo="yes" if country.photo else "no",
                cities=len(country.cities),
                attractions=attractions,
                holiday="sample" if packaged else "quote",
                missing=", ".join(gaps) if gaps else "—",
            )
        )
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    summary = {
        "countries": len(data.countries),
        "incomplete": incomplete,
        "photos": photos,
        "cities": cities,
        "excluded": sorted(HOLIDAY_EXCLUSIONS),
        "packages": sorted(packages),
    }
    print(json.dumps(summary))


if __name__ == "__main__":
    main()
