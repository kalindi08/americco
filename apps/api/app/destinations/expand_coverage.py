"""Build ISO-only country drafts for worldwide holiday coverage.

Reads a maintained country dataset and IANA zone.tab. Existing editorial
country records stay unchanged. Pakistan and North Korea are omitted.
Territories are written to a separate report, not the holiday catalogue.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any
from unicodedata import combining, normalize

from app.destinations.coverage import (
    CHECKED_ON,
    HOLIDAY_EXCLUSIONS,
    ISO_SOURCE,
    ZONE_SOURCE,
)
from app.destinations.importer import CONTENT, read

HERE = Path(__file__).resolve().parent
FACTS = HERE / "iso_facts.json"
TERRITORIES = HERE / "territories.json"

ASIA = {
    "Southern Asia": "south-asia",
    "South-Eastern Asia": "southeast-asia",
    "Eastern Asia": "east-asia",
    "Western Asia": "middle-east",
}
CONTINENT = {
    "Africa": "africa",
    "Asia": "asia",
    "Europe": "europe",
    "Oceania": "oceania",
}


def slugify(name: str) -> str:
    folded = "".join(c for c in normalize("NFD", name.casefold()) if not combining(c))
    slug = re.sub(r"[^a-z0-9]+", "-", folded).strip("-")
    if not slug or slug == "region":
        raise ValueError(f"Unusable slug for {name}")
    return slug[:64]


def continent_of(region: str, subregion: str | None) -> tuple[str, str | None]:
    if region == "Americas":
        if subregion == "South America":
            return "south-america", None
        return "north-america", None
    mapped = CONTINENT.get(region)
    if not mapped:
        raise ValueError(f"Unknown region {region}")
    return mapped, ASIA.get(subregion or "") if mapped == "asia" else None


def load_zones(path: Path) -> dict[str, list[str]]:
    zones: dict[str, list[str]] = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        parts = line.split("\t")
        if len(parts) < 3:
            continue
        zones.setdefault(parts[0], []).append(parts[2])
    return zones


def compact_facts(countries: list[dict[str, Any]], zones: dict[str, list[str]]) -> dict[str, Any]:
    independent = []
    territories = []
    for item in countries:
        iso2 = item["cca2"]
        record = {
            "iso2": iso2,
            "name": item["name"]["common"],
            "official": item["name"]["official"],
            "capital": (item.get("capital") or [None])[0],
            "currencies": list((item.get("currencies") or {}).keys()),
            "languages": list((item.get("languages") or {}).values()),
            "time_zones": zones.get(iso2, []),
            "region": item.get("region"),
            "subregion": item.get("subregion"),
            "independent": item.get("independent") is True,
            "un_member": item.get("unMember") is True,
        }
        if record["independent"] and record["un_member"]:
            independent.append(record)
        else:
            territories.append(
                {
                    "iso2": iso2,
                    "name": record["name"],
                    "independent": record["independent"],
                    "un_member": record["un_member"],
                    "region": record["region"],
                }
            )
    independent.sort(key=lambda row: row["name"])
    territories.sort(key=lambda row: row["name"])
    return {
        "checked_on": CHECKED_ON,
        "iso_source": ISO_SOURCE,
        "zone_source": ZONE_SOURCE,
        "countries": independent,
        "territories": territories,
    }


def join_list(items: list[str]) -> str:
    if len(items) == 1:
        return items[0]
    if len(items) == 2:
        return f"{items[0]} and {items[1]}"
    return f"{', '.join(items[:-1])} and {items[-1]}"


def iso_summary(fact: dict[str, Any]) -> str:
    place = fact.get("subregion") or fact.get("region") or "the world"
    parts = [f"{fact['name']} is in {place}."]
    if fact.get("capital"):
        parts.append(f"The capital is {fact['capital']}.")
    languages = fact.get("languages") or []
    if languages:
        label = "language" if len(languages) == 1 else "languages"
        parts.append(f"Listed {label}: {join_list(languages[:3])}.")
    currencies = fact.get("currencies") or []
    if currencies:
        parts.append(f"Currency code: {', '.join(currencies[:2])}.")
    parts.append("Travel notes remain in draft.")
    text = " ".join(parts)
    if len(text) > 200:
        text = text[:197].rsplit(" ", 1)[0] + "."
    return text


def country_record(fact: dict[str, Any], used_slugs: set[str], rank: int) -> dict[str, Any]:
    slug = slugify(fact["name"])
    if slug in used_slugs:
        slug = slugify(fact["official"])
    if slug in used_slugs:
        raise ValueError(f"Slug collision for {fact['iso2']}")
    used_slugs.add(slug)
    continent, region = continent_of(fact["region"], fact["subregion"])
    currencies = fact["currencies"][:4]
    languages = fact["languages"][:16]
    zones = fact["time_zones"][:12]
    if not currencies or not languages or not zones:
        raise ValueError(f"Incomplete ISO facts for {fact['iso2']}")
    aliases = [fact["iso2"].lower()]
    if fact["official"] != fact["name"] and len(fact["official"]) <= 80:
        aliases.append(fact["official"])
    return {
        "iso2": fact["iso2"],
        "slug": slug,
        "name": fact["name"],
        "continent": continent,
        "region": region,
        "capital": fact["capital"],
        "currencies": currencies,
        "languages": languages,
        "time_zones": zones,
        "summary": iso_summary(fact),
        "aliases": aliases,
        "rank": rank,
        "cities": [],
    }


def expand(facts: dict[str, Any]) -> dict[str, Any]:
    content = json.loads(CONTENT.read_text(encoding="utf-8"))
    existing = {country["iso2"]: country for country in content["countries"]}
    used = {country["slug"] for country in content["countries"]}
    added = []
    skipped = []
    for index, fact in enumerate(facts["countries"], start=1):
        iso2 = fact["iso2"]
        if iso2 in HOLIDAY_EXCLUSIONS:
            skipped.append(iso2)
            continue
        if iso2 in existing:
            continue
        added.append(country_record(fact, used, 800 + index))
    content["countries"] = content["countries"] + added
    content["checked_on"] = CHECKED_ON
    return {
        "content": content,
        "added": [row["iso2"] for row in added],
        "excluded": skipped,
        "kept": sorted(existing),
    }


def main(argv: list[str]) -> None:
    if len(argv) == 3:
        countries = json.loads(Path(argv[1]).read_text(encoding="utf-8"))
        facts = compact_facts(countries, load_zones(Path(argv[2])))
        FACTS.write_text(json.dumps(facts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        TERRITORIES.write_text(
            json.dumps(
                {
                    "checked_on": CHECKED_ON,
                    "note": (
                        "Territories and travel markets are listed separately "
                        "from holiday-package countries."
                    ),
                    "items": facts["territories"],
                },
                indent=2,
                ensure_ascii=False,
            )
            + "\n",
            encoding="utf-8",
        )
    elif FACTS.exists():
        facts = json.loads(FACTS.read_text(encoding="utf-8"))
    else:
        raise SystemExit("Pass countries.json and zone.tab, or keep iso_facts.json")
    result = expand(facts)
    CONTENT.write_text(
        json.dumps(result["content"], indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    read()
    print(
        f"countries={len(result['content']['countries'])} "
        f"added={len(result['added'])} excluded={','.join(result['excluded'])}"
    )


if __name__ == "__main__":
    main(sys.argv)
