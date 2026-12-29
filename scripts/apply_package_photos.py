"""Download extra licensed package photographs and write 3:2 WebP pairs."""

from __future__ import annotations

import json
import time
from io import BytesIO
from pathlib import Path

from PIL import Image

from apply_israel_photos import API, PHOTOS as ISRAEL, crop, get, plain
import urllib.parse

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "apps/web/features/home/photos/packages"
MANIFEST = ROOT / "docs/reports/package-photo-fetch.json"
CHOSEN = {
    "india-kerala": {
        "title": "File:Kerala Houseboat.jpg",
        "alt": "A houseboat on the Kerala backwaters",
    },
    "india-goa": {
        "title": "File:Palolem Beach.jpg",
        "alt": "Palolem Beach in south Goa",
    },
    "india-mumbai": {
        "title": "File:Gateway of India Mumbai.jpg",
        "alt": "The Gateway of India on Mumbai harbour",
    },
    "india-kashmir": {
        "title": "File:Dal Lake, Kashmir.jpg",
        "alt": "Dal Lake in Kashmir",
    },
    "india-varanasi": {
        "title": "File:Dashashwamedh Ghat.jpg",
        "alt": "Dashashwamedh Ghat on the Ganges in Varanasi",
    },
    "india-udaipur": {
        "title": "File:Lake Pichola.jpg",
        "alt": "Lake Pichola in Udaipur",
    },
    "india-jodhpur": {
        "title": "File:Mehrangarh Fort Jodhpur.jpg",
        "alt": "Mehrangarh Fort above Jodhpur",
    },
    "israel-masada": {
        "title": "File:Masada.jpg",
        "alt": "The plateau of Masada above the Judean desert",
    },
    "israel-acre": {
        "title": "File:Akko.jpg",
        "alt": "The old harbour of Acre",
    },
    "israel-caesarea": {
        "title": "File:Caesarea.jpg",
        "alt": "The remains at Caesarea",
    },
    "italy-rome": {
        "title": "File:Colosseo 2020.jpg",
        "alt": "The Colosseum in Rome",
    },
    "greece-athens": {
        "title": "File:The Parthenon in Athens.jpg",
        "alt": "The Parthenon on the Acropolis of Athens",
    },
    "united-states-new-york": {
        "title": "File:New York City skyline.jpg",
        "alt": "The New York City skyline",
    },
    "india-andaman": {
        "title": "File:Radhanagar Beach.jpg",
        "alt": "Radhanagar Beach in the Andaman Islands",
    },
    "india-tamil": {
        "title": "File:Meenakshi Amman Temple.jpg",
        "alt": "The Meenakshi Amman Temple in Madurai",
    },
    "india-himalaya": {
        "title": "File:Shimla.jpg",
        "alt": "The hill town of Shimla",
    },
    "mauritius-port-louis": {
        "title": "File:Port Louis Mauritius.jpg",
        "alt": "Port Louis, Mauritius",
    },
    "united-states-central-park": {
        "title": "File:Central Park New York.jpg",
        "alt": "Central Park in New York City",
    },
    "united-states-liberty": {
        "title": "File:Statue of Liberty 7.jpg",
        "alt": "The Statue of Liberty in New York harbour",
    },
    "mauritius-le-morne": {
        "title": "File:Le Morne Brabant.jpg",
        "alt": "Le Morne Brabant in Mauritius",
    },
    "mauritius-beach": {
        "title": "File:Mauritius beach.jpg",
        "alt": "A beach in Mauritius",
    },
}


def resolve(title: str) -> dict:
    query = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|mime|size|extmetadata",
            "iiurlwidth": "1600",
        }
    )
    data = json.loads(get(API + "?" + query).decode())
    page = next(iter(data.get("query", {}).get("pages", {}).values()))
    if "imageinfo" not in page:
        raise RuntimeError(title)
    return page


def main() -> None:
    PHOTOS.mkdir(parents=True, exist_ok=True)
    ISRAEL.mkdir(parents=True, exist_ok=True)
    manifest = []
    for key, item in CHOSEN.items():
        page = resolve(item["title"])
        info = page["imageinfo"][0]
        meta = info.get("extmetadata") or {}
        thumb = info.get("thumburl") or info["url"]
        time.sleep(1)
        image = Image.open(BytesIO(get(thumb)))
        folder = ISRAEL if key.startswith("israel-") else PHOTOS
        crop(image, 1280, 854).save(folder / f"{key}.webp", "WEBP", quality=82)
        crop(image, 640, 427).save(folder / f"{key}-card.webp", "WEBP", quality=80)
        record = {
            "key": key,
            "title": page.get("title", item["title"]),
            "alt": item["alt"],
            "creator": plain((meta.get("Artist") or {}).get("value", "")),
            "licence": (meta.get("LicenseShortName") or {}).get("value", ""),
            "source": f"https://commons.wikimedia.org/wiki/Special:Redirect/page/{page['pageid']}",
            "pageid": page["pageid"],
        }
        manifest.append(record)
        print(record["key"], record["creator"], record["licence"], record["pageid"])
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
