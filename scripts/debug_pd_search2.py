from fetch_country_photos import licence_ok, plain, search

queries = [
    "Masada",
    "Budapest",
    "Jerusalem Israel",
    "Lagos Nigeria",
    "Monaco",
]
for query in queries:
    pages = search(query)
    print("===", query, "count", len(pages))
    for page in pages[:8]:
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            print(" noinfo", page.get("title"))
            continue
        meta = info.get("extmetadata") or {}
        short = plain(meta.get("LicenseShortName", {}).get("value"))
        print(
            f" {info.get('mime')} {info.get('width')}x{info.get('height')} "
            f"{short!r} {page.get('title')}"
        )
