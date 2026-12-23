"""Apply inspected CC0 or public-domain replacements for weak country photographs."""

from __future__ import annotations

import json
from pathlib import Path

from fetch_country_photos import MANIFEST, PHOTOS, save_pair

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "apps/api/app/destinations/content.json"
MAP = ROOT / "apps/web/features/home/country-photos.ts"
PREVIEWS = ROOT / "docs/reports/pd-previews"

CHOSEN = {
    "israel": {
        "file": PREVIEWS / "israel-oct-1.jpg",
        "title": "File:20161020 162338 October 2016 in Israel.jpg",
        "pageid": 146355876,
        "licence": "CC0",
        "creator": "Rakoon",
        "alt": "View across the Sea of Galilee toward the hills of Israel",
        "name": "Israel",
    },
    "hungary": {
        "file": PREVIEWS / "hungary-danube.jpg",
        "title": "File:20211009 Danube from Liberty Bridge-0502.jpg",
        "pageid": 201783646,
        "licence": "CC0",
        "creator": "Balon Greyjoy",
        "alt": "View of the Danube from Liberty Bridge, Budapest, Hungary",
        "name": "Hungary",
    },
    "monaco": {
        "file": PREVIEWS / "monaco-harbour-pd.jpg",
        "title": "File:Monaco city and harbour.jpeg",
        "pageid": 130456,
        "licence": "Public domain",
        "creator": "Filip Maljkovic",
        "alt": "Monaco city and harbour",
        "name": "Monaco",
    },
    "nigeria": {
        "file": PREVIEWS / "nigeria-snake.jpg",
        "title": "File:Aerial Vegetation View of Snake Island Integrated Free Zone.jpg",
        "pageid": 141371886,
        "licence": "CC0",
        "creator": "Aaoe",
        "alt": "Aerial view of Snake Island and the Lagos waterfront, Nigeria",
        "name": "Nigeria",
    },
    "albania": {
        "file": PREVIEWS / "albania-pd.jpg",
        "title": "File:Bokërrimat e Muzinës.jpg",
        "pageid": 41105741,
        "licence": "CC0",
        "creator": "Albinfo",
        "alt": "Bokërrimat e Muzinës, southern Albania",
        "name": "Albania",
    },
    "barbados": {
        "file": PREVIEWS / "barbados-pd.jpg",
        "title": "File:Barbados View.JPG",
        "pageid": 154572247,
        "licence": "Public domain",
        "creator": "Self-photographed",
        "alt": "View of Barbados from a hill in the centre of the island",
        "name": "Barbados",
    },
    "el-salvador": {
        "file": PREVIEWS / "el-salvador-pd.jpg",
        "title": "File:Lislique (El Salvador).jpg",
        "pageid": 11263603,
        "licence": "Public domain",
        "creator": "Combo7",
        "alt": "Lislique, El Salvador",
        "name": "El Salvador",
    },
    "lebanon": {
        "file": PREVIEWS / "lebanon-pd.jpg",
        "title": "File:Barouk 3.JPG",
        "pageid": 47650784,
        "licence": "Public domain",
        "creator": "Yhabbouche",
        "alt": "Landscape of Lebanon",
        "name": "Lebanon",
    },
    "madagascar": {
        "file": PREVIEWS / "madagascar-pd.jpg",
        "title": "File:Beauté de Nosy Hara Madagascar Antsiranana 01.jpg",
        "pageid": 195349834,
        "licence": "CC0",
        "creator": "21Tortue",
        "alt": "Nosy Hara, Madagascar",
        "name": "Madagascar",
    },
    "romania": {
        "file": PREVIEWS / "romania-pd.jpg",
        "title": "File:Alone in the unspoilt wilderness (Unsplash).jpg",
        "pageid": 61361338,
        "licence": "CC0",
        "creator": "David Marcu",
        "alt": "Ciucaș Peak, Romania",
        "name": "Romania",
    },
    "senegal": {
        "file": PREVIEWS / "senegal-pd.jpg",
        "title": "File:Dembancane landscape with lake.jpg",
        "pageid": 186685543,
        "licence": "CC0",
        "creator": "Catjacket",
        "alt": "Landscape and lake in Dembancane, Senegal",
        "name": "Senegal",
    },
}


def update_map(slug: str, alt: str) -> None:
    source = MAP.read_text(encoding="utf-8")
    marker = f"  {json.dumps(slug) if not slug.isidentifier() else slug}: {{"
    start = source.find(marker)
    if start < 0:
        raise SystemExit(f"Missing map entry for {slug}")
    alt_at = source.find("    alt: ", start)
    end = source.find("\n", alt_at)
    source = source[:alt_at] + f"    alt: {json.dumps(alt, ensure_ascii=False)}," + source[end:]
    MAP.write_text(source, encoding="utf-8")


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    content = json.loads(CONTENT.read_text(encoding="utf-8"))
    photos = {item["key"]: item for item in content["photos"]}
    for slug, item in CHOSEN.items():
        raw = item["file"].read_bytes()
        save_pair(slug, raw)
        if not (PHOTOS / f"{slug}.webp").exists():
            raise SystemExit(f"Failed to write {slug}")
        record = {
            "title": item["title"],
            "pageid": item["pageid"],
            "licence": item["licence"],
            "creator": item["creator"],
            "alt": item["alt"],
            "slug": slug,
            "name": item["name"],
            "source": (
                f"https://commons.wikimedia.org/wiki/Special:Redirect/page/{item['pageid']}"
            ),
            "licence_line": f"{item['licence']}, Wikimedia Commons, owner review pending",
        }
        manifest["photos"][slug] = {**manifest["photos"].get(slug, {}), **record}
        photo = photos[slug]
        photo["alt"] = item["alt"]
        photo["creator"] = item["creator"]
        photo["licence"] = record["licence_line"]
        photo["source"] = record["source"]
        update_map(slug, item["alt"])
        print(f"applied {slug}")
    MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    CONTENT.write_text(
        json.dumps(content, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
