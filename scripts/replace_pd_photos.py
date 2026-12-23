"""Replace weak country photographs with CC0 or public-domain Commons files.

Uses category and title APIs because Commons search is often rate-limited.
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_country_photos import (
    MANIFEST,
    REJECT,
    WIKI,
    alt_text,
    api,
    category_files,
    get,
    licence_ok,
    plain,
    save_pair,
)

TARGETS = {
    "israel": (
        "Israel",
        [
            "Landscapes of Israel",
            "Landscapes of the Golan Heights",
            "Masada",
            "Views of Jerusalem",
            "Dead Sea",
            "Negev",
        ],
        [
            "File:Masada 042PAN.jpg",
            "File:Masada from the north.jpg",
            "File:Dead Sea by David Shankbone.jpg",
            "File:Israel-2013(2)-Aerial-Jerusalem-Temple Mount-Temple Mount (south exposure).jpg",
        ],
    ),
    "hungary": (
        "Hungary",
        [
            "Landscapes of Hungary",
            "Hungarian Parliament Building",
            "Danube in Budapest",
            "Views of Budapest",
            "Buda Castle",
        ],
        [
            "File:Budapest Parliament Building.jpg",
            "File:Hungarian Parliament Building from across the Danube.jpg",
            "File:Budapest from Gellert Hill.jpg",
        ],
    ),
    "monaco": (
        "Monaco",
        [
            "Landscapes of Monaco",
            "Port Hercule",
            "Views of Monaco",
            "Monte Carlo",
        ],
        [
            "File:Monaco city and harbour.jpeg",
            "File:Monaco from Roquebrune.jpg",
            "File:Port Hercule, Monaco.jpg",
        ],
    ),
    "nigeria": (
        "Nigeria",
        [
            "Landscapes of Nigeria",
            "Zuma Rock",
            "Lagos, Nigeria",
            "Abuja",
            "Olumo Rock",
        ],
        [
            "File:Zuma Rock.jpg",
            "File:Zuma Rock Nigeria.jpg",
            "File:Lagos Island skyline.jpg",
        ],
    ),
}
PD = ("cc0", "cc-zero", "public domain", "pd")
CANDIDATES = Path(__file__).resolve().parents[1] / "docs/reports/pd-photo-candidates.json"


def public_domain(licence: str) -> bool:
    value = licence.casefold()
    return value.startswith(PD) or "public domain" in value or value == "cc0"


def pages_for_titles(titles: list[str]) -> list[dict]:
    data = api(
        {
            "action": "query",
            "titles": "|".join(titles),
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
        }
    )
    return list(data.get("query", {}).get("pages", {}).values())


def describe(page: dict) -> dict | None:
    title = page.get("title", "")
    if not title or REJECT.search(title) or page.get("missing") is not None:
        return None
    info = (page.get("imageinfo") or [None])[0]
    if not info or info.get("mime") not in {"image/jpeg", "image/webp"}:
        return None
    width, height = int(info.get("width") or 0), int(info.get("height") or 0)
    if width < 800 or height < 500:
        return None
    meta = info.get("extmetadata") or {}
    licence = licence_ok(meta)
    if not licence or not public_domain(licence):
        return None
    creator = plain(meta.get("Artist", {}).get("value")) or plain(
        meta.get("Credit", {}).get("value")
    )
    description = plain(meta.get("ImageDescription", {}).get("value"))
    return {
        "title": title,
        "pageid": page.get("pageid"),
        "url": info.get("thumburl") or info.get("url"),
        "licence": licence,
        "creator": (creator or "Unknown")[:200],
        "description": description,
        "width": width,
        "height": height,
    }


def ranked(pages: list[dict]) -> list[dict]:
    found = []
    seen: set[int] = set()
    for page in pages:
        item = describe(page)
        if not item or not item["pageid"] or item["pageid"] in seen:
            continue
        seen.add(item["pageid"])
        score = item["width"] * item["height"] + (
            2_000_000 if item["width"] >= item["height"] else 0
        )
        found.append((score, item))
    found.sort(key=lambda pair: pair[0], reverse=True)
    return [item for _, item in found]


def collect(name: str, categories: list[str], titles: list[str]) -> list[dict]:
    pages: list[dict] = []
    if titles:
        print(f" titles {name}", flush=True)
        pages.extend(pages_for_titles(titles))
        time.sleep(1.5)
    for category in categories:
        print(f" category {name}: {category}", flush=True)
        try:
            pages.extend(category_files(category))
        except Exception as error:  # noqa: BLE001
            print(f"  skip {category}: {error}")
        time.sleep(1.8)
    return ranked(pages)


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    report: dict[str, list[dict]] = {}
    apply = "--apply" in sys.argv
    for slug, (name, categories, titles) in TARGETS.items():
        wiki = WIKI.get(slug, name)
        options = collect(name, categories, titles)
        report[slug] = options[:8]
        print(f"{slug}: {len(options)} public-domain candidates", flush=True)
        for item in options[:5]:
            print(f"  {item['title']} {item['width']}x{item['height']} {item['licence']}")
        if not apply or not options:
            continue
        chosen = options[0]
        save_pair(slug, get(chosen["url"]))
        chosen["alt"] = alt_text(name, chosen["description"] or chosen["title"])
        chosen["slug"] = slug
        chosen["name"] = name
        chosen["source"] = (
            f"https://commons.wikimedia.org/wiki/Special:Redirect/page/{chosen['pageid']}"
        )
        chosen["licence_line"] = (
            f"{chosen['licence']}, Wikimedia Commons, owner review pending"
        )
        manifest["photos"][slug] = chosen
        print(f"saved {slug}: {chosen['title']} ({chosen['licence']})")
        MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        time.sleep(1.2)
        _ = wiki
    CANDIDATES.write_text(json.dumps(report, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
