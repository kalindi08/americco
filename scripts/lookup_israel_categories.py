"""List Commons category photographs for Israel places."""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.parse
import urllib.request

UA = "AmericcoHolidays/1.0 (local licensed photo import; owner review pending)"
API = "https://commons.wikimedia.org/w/api.php"
CATEGORIES = {
    "tel-aviv": "Category:Beaches of Tel Aviv-Yafo",
    "eilat": "Category:Beaches of Eilat",
    "nazareth": "Category:Nazareth",
    "jerusalem": "Category:Old City of Jerusalem",
}


def get(params: dict[str, str]) -> dict:
    url = API + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                return json.loads(response.read().decode())
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == 5:
                raise
            wait = error.headers.get("Retry-After")
            time.sleep(int(wait) if wait and wait.isdigit() else 12 * (attempt + 1))
    return {}


def main() -> None:
    for key, category in CATEGORIES.items():
        time.sleep(8)
        data = get(
            {
                "action": "query",
                "format": "json",
                "generator": "categorymembers",
                "gcmtitle": category,
                "gcmtype": "file",
                "gcmlimit": "12",
                "prop": "imageinfo",
                "iiprop": "mime|size|extmetadata",
            }
        )
        print(f"\n=== {key} :: {category} ===")
        if data.get("error"):
            print(data["error"])
            continue
        pages = data.get("query", {}).get("pages", {})
        if not pages:
            print("no pages")
            continue
        for page in pages.values():
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata") or {}
            licence = (meta.get("LicenseShortName") or {}).get("value", "")
            print(
                page.get("title"),
                "|",
                licence,
                "|",
                info.get("mime"),
                "|",
                info.get("width"),
                "x",
                info.get("height"),
            )


if __name__ == "__main__":
    main()
