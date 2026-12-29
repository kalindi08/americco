"""Build unpublished research drafts via python -m app.catalog.build_research."""

from __future__ import annotations

import json
from pathlib import Path

from app.catalog.build_research import ISRAEL_ADVISORY, OUT, package
from app.catalog.bulk_india import INDIA
from app.catalog.bulk_intl import INTERNATIONAL
from app.catalog.bulk_routes import ISRAEL

ROUTES = [*ISRAEL, *INDIA, *INTERNATIONAL]

ROOT = Path(__file__).resolve().parents[4]
CONTENT = Path(__file__).resolve().parents[1] / "destinations" / "content.json"
BULK_PHOTOS = ROOT / "docs" / "reports" / "bulk-photo-fetch.json"
REFERENCES = Path(__file__).with_name("market_references.json")

INDIA_SOURCES = [
    "https://www.incredibleindia.org/",
    "https://www.namasteindiatrip.com/",
]
INTL_SOURCES = {
    "united-arab-emirates": ["https://www.visitdubai.com/", "https://www.sotc.in/holidays"],
    "thailand": ["https://www.tourismthailand.org/", "https://www.sotc.in/holidays"],
    "indonesia": ["https://www.indonesia.travel/", "https://www.sotc.in/holidays"],
    "vietnam": ["https://vietnam.travel/", "https://www.sotc.in/holidays"],
    "japan": ["https://www.japan.travel/en/", "https://www.sotc.in/holidays"],
    "south-korea": ["https://english.visitkorea.or.kr/", "https://www.sotc.in/holidays"],
    "sri-lanka": ["https://www.srilanka.travel/", "https://www.sotc.in/holidays"],
    "nepal": ["https://ntb.gov.np/", "https://www.sotc.in/holidays"],
    "bhutan": ["https://bhutan.travel/", "https://www.sotc.in/holidays"],
    "maldives": ["https://visitmaldives.com/", "https://www.sotc.in/holidays"],
    "seychelles": ["https://www.seychelles.travel/", "https://www.sotc.in/holidays"],
    "oman": ["https://experienceoman.om/", "https://www.sotc.in/holidays"],
    "qatar": ["https://visitqatar.com/", "https://www.sotc.in/holidays"],
    "egypt": ["https://www.experienceegypt.eg/", "https://www.sotc.in/tour-packages"],
    "morocco": ["https://www.visitmorocco.com/en", "https://www.sotc.in/holidays"],
    "kenya": ["https://magicalkenya.com/", "https://www.sotc.in/holidays"],
    "tanzania": ["https://www.tanzaniatourism.go.tz/", "https://www.sotc.in/holidays"],
    "south-africa": ["https://www.southafrica.net/", "https://www.sotc.in/holidays"],
    "france": ["https://www.france.fr/en", "https://www.sotc.in/holidays"],
    "italy": ["https://www.italia.it/en", "https://www.sotc.in/holidays"],
    "spain": ["https://www.spain.info/en/", "https://www.sotc.in/holidays"],
    "portugal": ["https://www.visitportugal.com/en", "https://www.sotc.in/holidays"],
    "greece": ["https://www.visitgreece.gr/", "https://www.sotc.in/holidays"],
    "switzerland": ["https://www.myswitzerland.com/en/", "https://www.sotc.in/holidays"],
    "austria": ["https://www.austria.info/en", "https://www.sotc.in/holidays"],
    "germany": ["https://www.germany.travel/en/home.html", "https://www.sotc.in/holidays"],
    "netherlands": ["https://www.holland.com/global/tourism.htm", "https://www.sotc.in/holidays"],
    "belgium": ["https://www.visitbelgium.com/", "https://www.sotc.in/holidays"],
    "czechia": ["https://www.visitczechia.com/en-us", "https://www.sotc.in/holidays"],
    "hungary": ["https://visithungary.com/", "https://www.sotc.in/holidays"],
    "croatia": ["https://croatia.hr/en-gb", "https://www.sotc.in/holidays"],
    "ireland": ["https://www.ireland.com/", "https://www.sotc.in/holidays"],
    "united-kingdom": ["https://www.visitbritain.com/", "https://www.sotc.in/holidays"],
    "iceland": ["https://www.visiticeland.com/", "https://www.sotc.in/holidays"],
    "norway": ["https://www.visitnorway.com/", "https://www.sotc.in/holidays"],
    "finland": ["https://www.visitfinland.com/", "https://www.sotc.in/holidays"],
    "sweden": ["https://visitsweden.com/", "https://www.sotc.in/holidays"],
    "denmark": ["https://www.visitdenmark.com/", "https://www.sotc.in/holidays"],
    "georgia": ["https://georgia.travel/", "https://www.sotc.in/holidays"],
    "armenia": ["https://armenia.travel/", "https://www.sotc.in/holidays"],
    "uzbekistan": ["https://uzbekistan.travel/en/", "https://www.sotc.in/holidays"],
    "kazakhstan": ["https://qaztourism.kz/", "https://www.sotc.in/holidays"],
    "australia": ["https://www.australia.com/", "https://www.sotc.in/holidays"],
    "new-zealand": ["https://www.newzealand.com/", "https://www.sotc.in/holidays"],
    "canada": ["https://travel.destinationcanada.com/", "https://www.sotc.in/holidays"],
    "united-states": ["https://www.visittheusa.com/", "https://www.sotc.in/tour-packages"],
    "mexico": ["https://www.visitmexico.com/", "https://www.sotc.in/holidays"],
    "peru": ["https://www.peru.travel/en", "https://www.sotc.in/holidays"],
    "brazil": ["https://visitbrasil.com/en/", "https://www.sotc.in/holidays"],
    "argentina": ["https://www.argentina.travel/en", "https://www.sotc.in/holidays"],
    "chile": ["https://www.chile.travel/", "https://www.sotc.in/holidays"],
    "cuba": ["https://www.cuba.travel/", "https://www.sotc.in/holidays"],
    "jamaica": ["https://www.visitjamaica.com/", "https://www.sotc.in/holidays"],
    "fiji": ["https://www.fiji.travel/", "https://www.sotc.in/holidays"],
    "philippines": ["https://philippines.travel/", "https://www.sotc.in/holidays"],
    "cambodia": ["https://www.tourismcambodia.com/", "https://www.sotc.in/holidays"],
    "laos": ["https://www.tourismlaos.org/", "https://www.sotc.in/holidays"],
    "malaysia": ["https://www.malaysia.travel/", "https://www.sotc.in/holidays"],
    "china": ["https://www.travelchina.org.cn/", "https://www.sotc.in/holidays"],
    "mauritius": ["https://www.mymauritius.travel/", "https://www.sotc.in/holidays"],
    "jordan": ["https://international.visitjordan.com/", "https://www.touristisrael.com/tours/"],
}

EXTRA_PHOTOS = [
    {
        "key": "dubai",
        "alt": "The Burj Khalifa at sunset in Dubai",
        "source": "https://unsplash.com/photos/burj-khalifa-towers-over-the-dubai-skyline-at-sunset-9n7rZJLWY7o",
        "licence": "Unsplash License, owner review pending",
        "creator": "zarlinaa",
    },
    {
        "key": "thailand",
        "alt": "A long-tail boat in the shallows of Krabi",
        "source": "https://unsplash.com/photos/a-traditional-thai-boat-floats-in-clear-turquoise-water-6b5IMhP0uIc",
        "licence": "Unsplash License, owner review pending",
        "creator": "Margo Evardson",
    },
]


def load_json(path: Path) -> object:
    return json.loads(path.read_text(encoding="utf-8"))


def country_photos() -> dict[str, dict[str, str]]:
    data = load_json(CONTENT)
    assert isinstance(data, dict)
    photo_rows = data["photos"]
    assert isinstance(photo_rows, list)
    photos = {}
    for row in photo_rows:
        photos[row["key"]] = {
            "key": row["key"],
            "alt": row["alt"][:200],
            "source": row["source"][:200],
            "licence": row["licence"][:200],
            "creator": (row["creator"] or "Wikimedia Commons contributor")[:200],
        }
    return photos


def bulk_photos() -> dict[str, dict[str, str]]:
    if not BULK_PHOTOS.exists():
        return {}
    rows = load_json(BULK_PHOTOS)
    assert isinstance(rows, list)
    photos = {}
    for row in rows:
        photos[row["key"]] = {
            "key": row["key"],
            "alt": row["alt"][:200],
            "source": row["source"][:200],
            "licence": row["licence"][:200],
            "creator": (row["creator"] or "Wikimedia Commons contributor")[:200],
        }
    return photos


def days(stops: list[tuple[str, str, str, list[str]]]) -> list[dict[str, object]]:
    return [
        {
            "day": index,
            "title": title[:120],
            "description": text,
            "location": location[:80],
            "activities": [item[:200] for item in activities[:8]],
            "optional_activities": [],
        }
        for index, (title, text, location, activities) in enumerate(stops, start=1)
    ]


def sources_for(route: dict[str, object]) -> list[str]:
    country = str(route["country"])
    category = str(route["category"])
    extra_raw = route.get("sources", [])
    extra = [str(url) for url in extra_raw] if isinstance(extra_raw, list) else []
    if category == "israel":
        return [ISRAEL_ADVISORY, "https://www.gov.il/en/departments/ministry_of_tourism", *extra][
            :8
        ]
    if category == "india":
        return [*INDIA_SOURCES, *extra][:8]
    return INTL_SOURCES.get(country, ["https://www.sotc.in/holidays"])[:8]


def build_package(
    route: dict[str, object], observations: list[dict[str, object]]
) -> dict[str, object]:
    stops = route["stops"]
    assert isinstance(stops, list)
    photos = route["photos"]
    assert isinstance(photos, list)
    row = package(
        slug=route["slug"],
        country=route["country"],
        title=route["title"],
        style=route["style"],
        short_description=str(route["short"])[:280],
        start_place=route["start"],
        end_place=route["end"],
        route=route["route"],
        highlights=route["highlights"],
        interests=route["interests"],
        overview=route["overview"],
        photos=photos,
        categories=[route["category"]],
        source_urls=sources_for(route),
        itinerary=days(stops),
        last_verified_at=None,
        seasonal=route.get("seasonal")
        or "Season, opening days and local advisories need editor confirmation before any public listing.",
    )
    if observations:
        row["market_observations"] = observations
    return row


def expand(catalog: dict[str, object]) -> None:
    references = load_json(REFERENCES)
    assert isinstance(references, dict)
    photo_rows = catalog["photos"]
    package_rows = catalog["packages"]
    assert isinstance(photo_rows, list)
    assert isinstance(package_rows, list)
    photos = {row["key"]: row for row in photo_rows}
    photos.update(country_photos())
    photos.update(bulk_photos())
    for row in EXTRA_PHOTOS:
        photos.setdefault(row["key"], row)
    for pilot in package_rows:
        if pilot["slug"] in references:
            if pilot.get("market_observations"):
                raise ValueError(f"Duplicate pilot references for {pilot['slug']}")
            pilot["market_observations"] = references.pop(pilot["slug"])
    existing = {row["slug"] for row in package_rows}
    added = []
    for route in ROUTES:
        if route["slug"] in existing:
            raise RuntimeError(f"Duplicate slug {route['slug']}")
        existing.add(route["slug"])
        added.append(build_package(route, references.pop(route["slug"], [])))
    if references:
        raise ValueError(f"Market references for unknown routes: {list(references)}")
    used: set[str] = set()
    for package_row in [*package_rows, *added]:
        photo_keys = package_row["photos"]
        assert isinstance(photo_keys, list)
        used.update(str(key) for key in photo_keys)
    if missing := used.difference(photos):
        raise ValueError(f"Missing gallery assets: {sorted(missing)}")
    for package_row in [*package_rows, *added]:
        photo_keys = package_row["photos"]
        assert isinstance(photo_keys, list)
        originals = {photos[key]["source"] for key in photo_keys}
        if len(originals) != len(photo_keys):
            raise ValueError(f"Repeated gallery original for {package_row['slug']}")
    catalog["photos"] = [photos[key] for key in photos if key in used]
    catalog["packages"] = [*package_rows, *added]
    final_photos = catalog["photos"]
    assert isinstance(final_photos, list)
    if len(final_photos) > 500:
        raise RuntimeError("Photo catalogue exceeds importer limit")
    temporary = OUT.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8", newline="\n")
    temporary.replace(OUT)
    counts: dict[str, int] = {}
    final_packages = catalog["packages"]
    assert isinstance(final_packages, list)
    for package_row in final_packages:
        for category in package_row["categories"]:
            counts[category] = counts.get(category, 0) + 1
    print(
        json.dumps(
            {
                "packages": len(final_packages),
                "photos": len(final_photos),
                "added": len(added),
                "categories": counts,
                "observations": sum(
                    len(row.get("market_observations") or []) for row in final_packages
                ),
            },
            indent=2,
        )
    )
