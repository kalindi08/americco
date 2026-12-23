import json
import time

from fetch_country_photos import api, licence_ok, plain

TITLES = [
    "File:Monaco city and harbour.jpeg",
    "File:Nigerian Public Domain 717.jpg",
    "File:20161020 162338 October 2016 in Israel.jpg",
    "File:20211009 Danube from Liberty Bridge-0502.jpg",
]


def main() -> None:
    data = api(
        {
            "action": "query",
            "titles": "|".join(TITLES),
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
        }
    )
    for page in data.get("query", {}).get("pages", {}).values():
        info = (page.get("imageinfo") or [None])[0]
        meta = (info or {}).get("extmetadata") or {}
        print(
            json.dumps(
                {
                    "title": page.get("title"),
                    "pageid": page.get("pageid"),
                    "missing": page.get("missing"),
                    "mime": None if not info else info.get("mime"),
                    "width": None if not info else info.get("width"),
                    "height": None if not info else info.get("height"),
                    "url": None if not info else (info.get("thumburl") or info.get("url")),
                    "licence": None if not info else licence_ok(meta),
                    "creator": None
                    if not info
                    else plain(meta.get("Artist", {}).get("value"))
                    or plain(meta.get("Credit", {}).get("value")),
                    "description": None
                    if not info
                    else plain(meta.get("ImageDescription", {}).get("value"))[:200],
                },
                ensure_ascii=False,
            )
        )
        time.sleep(0.2)


if __name__ == "__main__":
    main()
