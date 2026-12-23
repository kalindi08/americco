"""Look up licensed Wikimedia Commons photographs for Israel places."""

from __future__ import annotations

import json
import time
import urllib.parse
import urllib.request

UA = "AmericcoHolidays/1.0 (local licensed photo import; owner review pending)"
API = "https://commons.wikimedia.org/w/api.php"
QUERIES = {
    "jerusalem": "Jerusalem Old City walls",
    "tel-aviv": "Tel Aviv beach",
    "haifa": "Bahai gardens Haifa",
    "eilat": "Eilat beach",
    "nazareth": "Nazareth Israel",
    "dead-sea": "Dead Sea Israel",
}


def get(params: dict[str, str]) -> dict:
    url = API + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                return json.loads(response.read().decode())
        except Exception as error:
            if attempt == 5:
                raise
            time.sleep(4 * (attempt + 1))
            print("retry", error)
    return {}


def main() -> None:
    for key, query in QUERIES.items():
        time.sleep(2)
        data = get(
            {
                "action": "query",
                "format": "json",
                "generator": "search",
                "gsrsearch": query,
                "gsrnamespace": "6",
                "gsrlimit": "8",
                "prop": "imageinfo",
                "iiprop": "url|mime|size|extmetadata",
                "iiurlwidth": "1280",
            }
        )
        print(f"\n=== {key} :: {query} ===")
        if data.get("error"):
            print(data["error"])
            continue
        pages = data.get("query", {}).get("pages", {})
        if not pages:
            print("no pages", list(data.keys()), data.get("warnings"))
            continue
        for page in pages.values():
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata") or {}
            licence = (meta.get("LicenseShortName") or {}).get("value", "")
            artist = (meta.get("Artist") or {}).get("value", "")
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
                "|",
                artist[:90].replace("\n", " "),
            )


if __name__ == "__main__":
    main()
