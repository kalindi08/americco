"""Collect public-domain landscape candidates for countries that still use copyrighted photos."""

from __future__ import annotations

import json
import re
import time
from pathlib import Path

from fetch_country_photos import CONTENT, WIKI, category_files
from replace_pd_photos import public_domain, ranked

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/reports/pd-country-candidates.json"
SKIP = re.compile(
    r"print|engraving|lithograph|drawing|painting|fresco|postcard|stamp|"
    r"portrait|baby|lexus|firewood|flood|bus stop|diagram|chart|"
    r"fortepan|btv1b|rallye|iss\d|orbit|night lights|map of|"
    r"woman|man |people|crowd|soldier",
    re.I,
)


def copyrighted(licence: str) -> bool:
    return not public_domain(licence.split(",")[0])


def usable(item: dict, name: str, wiki: str) -> bool:
    blob = f"{item['title']} {item['description']}"
    if SKIP.search(blob):
        return False
    if item["width"] < item["height"]:
        return False
    needles = {name.casefold(), wiki.casefold(), wiki.split("(")[0].strip().casefold()}
    return any(len(needle) >= 3 and needle in blob.casefold() for needle in needles)


def main() -> None:
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    licences = {item["key"]: item["licence"] for item in data["photos"]}
    report: dict[str, list[dict]] = {}
    if OUT.exists():
        report = json.loads(OUT.read_text(encoding="utf-8"))
    for country in data["countries"]:
        slug = country["slug"]
        if slug in {"thailand", "switzerland"}:
            continue
        licence = licences.get(slug, "")
        if not copyrighted(licence):
            continue
        if slug in report:
            print(f"skip {slug}", flush=True)
            continue
        name = country["name"]
        wiki = WIKI.get(slug, name)
        pages = []
        for category in (
            f"Landscapes of {wiki}",
            f"Landscapes of {name}",
            f"Landscapes of the {name}",
        ):
            print(f"{slug}: {category}", flush=True)
            try:
                pages.extend(category_files(category))
            except Exception as error:  # noqa: BLE001
                print(f"  skip {error}")
            time.sleep(1.4)
        options = [item for item in ranked(pages) if usable(item, name, wiki)]
        report[slug] = [
            {
                "title": item["title"],
                "licence": item["licence"],
                "width": item["width"],
                "height": item["height"],
                "pageid": item["pageid"],
                "url": item["url"],
                "creator": item["creator"],
                "description": item["description"][:200],
            }
            for item in options[:5]
        ]
        print(f"{slug}: {len(options)} usable", flush=True)
        OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
