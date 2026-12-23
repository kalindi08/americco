import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs/reports/country-photo-fetch.json"
CANDIDATES = ROOT / "docs/reports/pd-country-candidates.json"
EXTRA = {
    "israel": {
        "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/20161020_162338_October_2016_in_Israel.jpg/1280px-20161020_162338_October_2016_in_Israel.jpg",
        "description": "October 2016 in Israel",
        "width": 4928,
        "height": 3264,
    },
    "hungary": {
        "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/20211009_Danube_from_Liberty_Bridge-0502.jpg/1280px-20211009_Danube_from_Liberty_Bridge-0502.jpg",
        "description": "View of the Danube from Liberty Bridge, Budapest, Hungary.",
        "width": 5760,
        "height": 3840,
    },
    "monaco": {
        "url": "https://upload.wikimedia.org/wikipedia/commons/7/76/Monaco_city_and_harbour.jpeg",
        "description": "Monaco city and harbour view",
        "width": 1280,
        "height": 960,
    },
    "nigeria": {
        "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg/1280px-Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg",
        "description": "Aerial view of Snake Island Integrated Free Zone, Lagos, Nigeria",
        "width": 5472,
        "height": 3648,
    },
}


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    candidates = json.loads(CANDIDATES.read_text(encoding="utf-8"))
    for slug, record in manifest["photos"].items():
        extra = EXTRA.get(slug)
        if extra:
            record.update(extra)
            continue
        title = record.get("title")
        for item in candidates.get(slug, []):
            if item["title"] == title:
                record["url"] = item["url"]
                record["description"] = item["description"]
                record["width"] = item["width"]
                record["height"] = item["height"]
                break
    MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("manifest cleaned")


if __name__ == "__main__":
    main()
