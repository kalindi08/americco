"""Download candidate Israel photographs for visual review."""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

UA = "AmericcoHolidays/1.0 (local licensed photo import; owner review pending)"
API = "https://commons.wikimedia.org/w/api.php"
OUT = Path(__file__).resolve().parents[1] / "docs/reports/israel-previews"
TITLES = {
    "jerusalem": "File:Old City Walls (Jerusalem) 20180704.jpg",
    "jerusalem-b": "File:Old City Walls and Tower of David in Jerusalem (2019) 01.jpg",
    "tel-aviv": "File:102897 tel-aviv jaffa beach PikiWiki Israel.jpg",
    "tel-aviv-b": "File:100203 the beaches of tel aviv and old jaffa PikiWiki Israel.jpg",
    "haifa": "File:Haifa Bahai Garden.JPG",
    "haifa-b": "File:Bahai Garden in Haifa Israel.jpg",
    "eilat": "File:Beach (2063993595).jpg",
    "eilat-b": "File:Beach (2536021265).jpg",
    "nazareth": "File:99346 nazareth - general view PikiWiki Israel.jpg",
    "nazareth-b": "File:20110223 Israel 0250 Nazareth (5539870213).jpg",
    "dead-sea": "File:PikiWiki Israel 37559 Judea Desert and Dead Sea.jpg",
    "dead-sea-b": "File:Ein Bokek. Dead Sea. Israel. 05.jpg",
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


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    titles = "|".join(TITLES.values())
    query = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "titles": titles,
            "prop": "imageinfo",
            "iiprop": "url|mime|size|extmetadata",
            "iiurlwidth": "1280",
        }
    )
    data = json.loads(get(API + "?" + query).decode())
    by_title = {
        page.get("title"): page for page in data.get("query", {}).get("pages", {}).values()
    }
    for key, title in TITLES.items():
        page = by_title.get(title)
        if not page:
            print("missing", title)
            continue
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        thumb = info.get("thumburl") or info.get("url")
        print(
            key,
            "|",
            (meta.get("LicenseShortName") or {}).get("value"),
            "|",
            (meta.get("Artist") or {}).get("value", "")[:80],
            "|",
            page.get("pageid"),
            "|",
            thumb,
        )
        if thumb:
            time.sleep(1)
            (OUT / f"{key}.jpg").write_bytes(get(thumb))
            print("saved", key)


if __name__ == "__main__":
    main()
