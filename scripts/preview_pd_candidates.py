"""Download preview thumbs so candidate public-domain photos can be inspected."""

from __future__ import annotations

import time
from pathlib import Path

from fetch_country_photos import get

OUT = Path(__file__).resolve().parents[1] / "docs/reports/pd-previews"
FILES = {
    "israel-masada": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/2010-06-18_10-43-01_Israel_Masada_JH_%2852765125818%29.jpg/1280px-2010-06-18_10-43-01_Israel_Masada_JH_%2852765125818%29.jpg",
    "israel-masada-2": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/2010-06-18_10-58-11_Israel_Masada_JH_%2852764986239%29.jpg/1280px-2010-06-18_10-58-11_Israel_Masada_JH_%2852764986239%29.jpg",
    "israel-nasa": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/The_city_lights_of_Jerusalem%2C_Israel_%28iss069e009486%29.jpg/1280px-The_city_lights_of_Jerusalem%2C_Israel_%28iss069e009486%29.jpg",
    "hungary-danube": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/20211009_Danube_from_Liberty_Bridge-0502.jpg/1280px-20211009_Danube_from_Liberty_Bridge-0502.jpg",
    "hungary-danube-3": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/20211009_Danube_from_Liberty_Bridge-0503.jpg/1280px-20211009_Danube_from_Liberty_Bridge-0503.jpg",
    "monaco-state": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Dr%C5%BEava_Monako.jpg/1280px-Dr%C5%BEava_Monako.jpg",
    "monaco-harbour-pd": "https://commons.wikimedia.org/wiki/Special:FilePath/Monaco%20city%20and%20harbour.jpeg?width=1280",
    "monaco-trutat": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/MHNT_PHa_912_Mo78.jpg/1280px-MHNT_PHa_912_Mo78.jpg",
    "nigeria-zuma": "https://upload.wikimedia.org/wikipedia/commons/d/d6/Nigerian_Public_Domain_717.jpg",
    "nigeria-snake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg/1280px-Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg",
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, url in FILES.items():
        path = OUT / f"{name}.jpg"
        print(f"get {name}", flush=True)
        path.write_bytes(get(url))
        time.sleep(1.2)


if __name__ == "__main__":
    main()
