from __future__ import annotations

import time
from pathlib import Path

from fetch_country_photos import get

OUT = Path(__file__).resolve().parents[1] / "docs/reports/pd-previews"
FILES = {
    "nigeria-zuma": "https://commons.wikimedia.org/wiki/Special:FilePath/Nigerian_Public_Domain_717.jpg?width=1280",
    "nigeria-snake": "https://commons.wikimedia.org/wiki/Special:FilePath/Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg?width=1280",
    "monaco-garden": "https://commons.wikimedia.org/wiki/Special:FilePath/Exotic_garden_seen_from_Monaco-Ville.jpg?width=1280",
    "monaco-turbie": "https://commons.wikimedia.org/wiki/Special:FilePath/Costa_da_La_Turbie.JPG?width=1280",
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    time.sleep(12)
    for name, url in FILES.items():
        print(f"get {name}", flush=True)
        (OUT / f"{name}.jpg").write_bytes(get(url))
        time.sleep(4)


if __name__ == "__main__":
    main()
