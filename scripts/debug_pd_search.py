from fetch_country_photos import licence_ok, plain, search

queries = [
    "Masada Israel",
    "Budapest Parliament",
    "Monaco harbour",
    "Zuma Rock Nigeria",
]
for query in queries:
    print("===", query)
    for page in search(query):
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            print(" noinfo", page.get("title"))
            continue
        meta = info.get("extmetadata") or {}
        short = plain(meta.get("LicenseShortName", {}).get("value"))
        usage = plain(meta.get("UsageTerms", {}).get("value"))
        licence = licence_ok(meta)
        print(
            f" {info.get('mime')} {info.get('width')}x{info.get('height')} "
            f"licence={licence!r} short={short!r} usage={usage!r} {page.get('title')}"
        )
