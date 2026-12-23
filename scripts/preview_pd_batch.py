from __future__ import annotations

import json
import time
from pathlib import Path

from fetch_country_photos import get

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "docs/reports/pd-country-candidates.json").read_text(encoding="utf-8"))
OUT = ROOT / "docs/reports/pd-previews"
PICKS = {
    "bhutan": "File:Bhutan morning landscape.jpg",
    "cambodia": "File:Chrey Thom Waterfall Mondulkiri.jpg",
    "south-korea": "File:Changnyeong fields.jpg",
    "qatar": "File:Desert Qatar.JPG",
    "saudi-arabia": "File:Sadus Saudi Arabia.jpg",
    "greece": "File:Bay of Skroponeria, Boeotia, central Greece.jpg",
    "portugal": "File:El Sol se pone sobre el Atlántico.jpg",
    "kenya": "File:Africa-29.jpg",
    "morocco": "File:093 Oasis du Fint.JPG",
    "seychelles": "File:Coconut plantation La Digue.jpg",
    "argentina": "File:2006 0220Huechulaufquen0037.JPG",
    "new-zealand": "File:Aotea Lagoon,Porirua,NZ from north-east.jpg",
    "albania": "File:Bokërrimat e Muzinës.jpg",
    "bangladesh": "File:Beautiful Bangladesh River - 12.jpg",
    "barbados": "File:Barbados View.JPG",
    "costa-rica": "File:Atardecer en Manuel Antonio.jpg",
    "fiji": "File:E37 Korotogo, Fiji (June-July 2015) 35.JPG",
    "haiti": "File:Gfp-full-mountain-view.jpg",
    "iceland": "File:Berufjörður (East-Iceland) - Roland Larsson 2017-05-28 (Unsplash SCjhLOM 4ks).jpg",
    "ireland": "File:Aran Island stone walls.jpg",
    "madagascar": "File:Beauté de Nosy Hara Madagascar Antsiranana 01.jpg",
    "romania": "File:Alone in the unspoilt wilderness (Unsplash).jpg",
    "senegal": "File:Dembancane landscape with lake.jpg",
    "tunisia": "File:AFR V2 D119 Tunisian landscape view taken from the Tellat pass.jpg",
    "lebanon": "File:Barouk 3.JPG",
    "el-salvador": "File:Lislique (El Salvador).jpg",
}


def find(slug: str, title: str) -> dict:
    for item in DATA[slug]:
        if item["title"] == title:
            return item
    raise SystemExit(f"missing {slug} {title}")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, title in PICKS.items():
        item = find(slug, title)
        path = OUT / f"{slug}-pd.jpg"
        print(f"get {slug}", flush=True)
        path.write_bytes(get(item["url"]))
        time.sleep(2.2)


if __name__ == "__main__":
    main()
