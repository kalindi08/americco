"""Download chosen Israel photographs and write 3:2 WebP pairs."""

from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PHOTOS = ROOT / "apps/web/features/home/photos/israel"
MANIFEST = ROOT / "docs/reports/israel-photo-fetch.json"
UA = "AmericcoHolidays/1.0 (local licensed photo import; owner review pending)"
API = "https://commons.wikimedia.org/w/api.php"
TAGS = re.compile(r"<[^>]+>")
CHOSEN = {
    "israel-jerusalem": {
        "title": "File:Old City Walls and Tower of David in Jerusalem (2019) 01.jpg",
        "alt": "Old city walls and the Tower of David in Jerusalem",
    },
    "israel-tel-aviv": {
        "title": "File:102897 tel-aviv jaffa beach PikiWiki Israel.jpg",
        "alt": "Tel Aviv beach and skyline on the Mediterranean coast",
    },
    "israel-haifa": {
        "title": "File:Haifa Bahai Garden.JPG",
        "alt": "Bahai gardens looking down over Haifa and the harbour",
    },
    "israel-eilat": {
        "title": "File:Beach (2536021265).jpg",
        "alt": "The Red Sea shore and mountains behind Eilat",
    },
    "israel-nazareth": {
        "title": "File:20110223 Israel 0250 Nazareth (5539870213).jpg",
        "alt": "The Basilica of the Annunciation in Nazareth",
    },
    "israel-dead-sea": {
        "title": "File:PikiWiki Israel 37559 Judea Desert and Dead Sea.jpg",
        "alt": "The Dead Sea seen from the Judean desert",
    },
}


def get(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            wait = error.headers.get("Retry-After")
            time.sleep(int(wait) if wait and wait.isdigit() else 12 * (attempt + 1))
    raise RuntimeError(url)


def plain(value: str) -> str:
    return TAGS.sub("", value).replace("&amp;", "&").strip()


def crop(image: Image.Image, width: int, height: int) -> Image.Image:
    source = image.convert("RGB")
    target = width / height
    current = source.width / source.height
    if current > target:
        new_width = int(source.height * target)
        left = (source.width - new_width) // 2
        source = source.crop((left, 0, left + new_width, source.height))
    else:
        new_height = int(source.width / target)
        top = (source.height - new_height) // 2
        source = source.crop((0, top, source.width, top + new_height))
    return source.resize((width, height), Image.Resampling.LANCZOS)


def main() -> None:
    PHOTOS.mkdir(parents=True, exist_ok=True)
    titles = "|".join(item["title"] for item in CHOSEN.values())
    query = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "titles": titles,
            "prop": "imageinfo",
            "iiprop": "url|mime|size|extmetadata",
            "iiurlwidth": "1600",
        }
    )
    data = json.loads(get(API + "?" + query).decode())
    pages = {
        page.get("title"): page
        for page in data.get("query", {}).get("pages", {}).values()
    }
    manifest = []
    for key, item in CHOSEN.items():
        page = pages[item["title"]]
        info = page["imageinfo"][0]
        meta = info.get("extmetadata") or {}
        thumb = info.get("thumburl") or info["url"]
        time.sleep(1)
        image = Image.open(BytesIO(get(thumb)))
        crop(image, 1280, 854).save(PHOTOS / f"{key}.webp", "WEBP", quality=82)
        crop(image, 640, 427).save(PHOTOS / f"{key}-card.webp", "WEBP", quality=80)
        record = {
            "key": key,
            "title": item["title"],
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
