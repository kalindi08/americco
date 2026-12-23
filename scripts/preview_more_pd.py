from __future__ import annotations

import json
import time
from pathlib import Path

from fetch_country_photos import get

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "docs/reports/pd-photo-candidates-more.json").read_text(encoding="utf-8"))
OUT = ROOT / "docs/reports/pd-previews"
WANTED = {
    "israel-oct-1": "File:20161020 162338 October 2016 in Israel.jpg",
    "israel-oct-2": "File:20161020 174108 October 2016 in Israel.jpg",
    "israel-oct-3": "File:20161020 180048 October 2016 in Israel.jpg",
    "israel-desert": "File:69. Le desert de Judee entre Masada et ez-Zuweirah.jpg",
    "israel-masada-4": "File:2010-06-18 11-17-04 Israel Masada JH (52764348302).jpg",
    "nigeria-zuma": "File:Nigerian Public Domain 717.jpg",
    "nigeria-snake": "File:Aerial Vegetation View of Snake Island Integrated Free Zone.jpg",
    "monaco-garden": "File:Exotic garden seen from Monaco-Ville.jpg",
    "monaco-turbie": "File:Costa da La Turbie.JPG",
}


def find(title: str) -> dict:
    for items in DATA.values():
        for item in items:
            if item["title"] == title:
                return item
    raise SystemExit(f"missing {title}")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, title in WANTED.items():
        item = find(title)
        path = OUT / f"{name}.jpg"
        print(f"get {name}", flush=True)
        path.write_bytes(get(item["url"]))
        time.sleep(2.0)


if __name__ == "__main__":
    main()
