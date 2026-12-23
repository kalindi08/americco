import time
from pathlib import Path

from fetch_country_photos import get

OUT = Path(__file__).resolve().parents[1] / "docs/reports/pd-previews"
URLS = {
    "nigeria-zuma": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Nigerian_Public_Domain_717.jpg/960px-Nigerian_Public_Domain_717.jpg",
    "nigeria-snake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg/1280px-Aerial_Vegetation_View_of_Snake_Island_Integrated_Free_Zone.jpg",
}


def main() -> None:
    time.sleep(3)
    for name, url in URLS.items():
        print(f"get {name}", flush=True)
        (OUT / f"{name}.jpg").write_bytes(get(url))
        time.sleep(4)


if __name__ == "__main__":
    main()
