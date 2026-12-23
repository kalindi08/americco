"""Download licensed Wikimedia photographs for destination countries that have none.

Each file is cropped to the existing 3:2 WebP pair (840x560 and 480x320). Licences
must be CC BY, CC BY-SA, CC0 or public domain. Flags, maps, coats of arms and SVG
files are rejected. Owner review of every file is still required.
"""

from __future__ import annotations

import html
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
CONTENT = ROOT / "apps/api/app/destinations/content.json"
PHOTOS = ROOT / "apps/web/features/home/photos/countries"
MANIFEST = ROOT / "docs/reports/country-photo-fetch.json"
UA = "AmericcoHolidays/1.0 (local licensed photo import; owner review pending)"
API = "https://commons.wikimedia.org/w/api.php"
WIKI = {
    "bahamas": "The Bahamas",
    "cape-verde": "Cape Verde",
    "congo": "Republic of the Congo",
    "czechia": "Czech Republic",
    "dr-congo": "Democratic Republic of the Congo",
    "gambia": "The Gambia",
    "georgia": "Georgia (country)",
    "ivory-coast": "Ivory Coast",
    "micronesia": "Federated States of Micronesia",
    "sao-tome-and-principe": "São Tomé and Príncipe",
    "timor-leste": "East Timor",
    "vatican-city": "Vatican City",
}
REJECT = re.compile(
    r"flag|coat[ _-]?of[ _-]?arms|locator|location[ _-]?map|map[ _-]?of|"
    r"\bmap\b|emblem|seal[ _-]?of|\blogo\b|icon|orthographic|blank[ _-]?map|"
    r"administrative|arms[ _-]?of|banner[ _-]?of|wiki[ _-]?project|\.svg|"
    r"coa[ _-]|relief[ _-]?map|topographic|outline[ _-]?map|iso[ _-]?3166|"
    r"collage|montage|stamp|postage|colnect|banknote|coin|postcard|"
    r"diagram|poster|screenshot|\.png|chart|graph|arrivals|statistics|"
    r"infographic|coat of arms|parking|prison|izolator|detention|"
    r"visitors authority|guest house",
    re.I,
)
ALLOWED_LICENCE = re.compile(
    r"^(cc0|cc-zero|public domain|pd\b|cc[ -]?by(?:[ -]?sa)?(?:[ -]?\d(?:\.\d)?)?)",
    re.I,
)
BLOCKED_LICENCE = re.compile(r"\bnc\b|\bnd\b|gfdl|fair use|all rights reserved", re.I)
TAGS = re.compile(r"<[^>]+>")
SPACE = re.compile(r"\s+")


def get(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    for attempt in range(7):
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code in {429, 500, 502, 503, 504} and attempt < 6:
                wait = error.headers.get("Retry-After")
                time.sleep(int(wait) if wait and wait.isdigit() else 8 * (attempt + 1))
                continue
            raise
        except urllib.error.URLError:
            if attempt < 6:
                time.sleep(4 * (attempt + 1))
                continue
            raise
    raise RuntimeError(f"Failed to fetch {url}")


def api(params: dict[str, str]) -> dict:
    query = urllib.parse.urlencode({**params, "format": "json"})
    return json.loads(get(f"{API}?{query}").decode("utf-8"))


def plain(value: str | None) -> str:
    if not value:
        return ""
    text = html.unescape(TAGS.sub(" ", value))
    return SPACE.sub(" ", text).strip()


def licence_ok(meta: dict) -> str | None:
    short = plain(meta.get("LicenseShortName", {}).get("value"))
    usage = plain(meta.get("UsageTerms", {}).get("value"))
    blob = f"{short} {usage}"
    if BLOCKED_LICENCE.search(blob):
        return None
    if ALLOWED_LICENCE.search(short) or short.lower() in {"cc0", "public domain"}:
        return short or "Public domain"
    if "public domain" in blob.lower() or "cc0" in blob.lower():
        return "Public domain"
    return None


def search(query: str) -> list[dict]:
    data = api(
        {
            "action": "query",
            "generator": "search",
            "gsrsearch": query,
            "gsrnamespace": "6",
            "gsrlimit": "12",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
        }
    )
    pages = data.get("query", {}).get("pages", {})
    return list(pages.values())


def category_files(category: str) -> list[dict]:
    data = api(
        {
            "action": "query",
            "generator": "categorymembers",
            "gcmtitle": f"Category:{category}",
            "gcmtype": "file",
            "gcmlimit": "20",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
        }
    )
    pages = data.get("query", {}).get("pages", {})
    return list(pages.values())


def relevant(name: str, wiki: str, title: str, description: str) -> bool:
    blob = f"{title} {description}".casefold()
    needles = {
        name.casefold(),
        wiki.casefold(),
        wiki.split("(")[0].strip().casefold(),
        name.removeprefix("The ").casefold(),
        wiki.removeprefix("The ").casefold(),
    }
    return any(len(needle) >= 3 and needle in blob for needle in needles)


def pick(pages: list[dict], name: str, wiki: str, require_relevant: bool = True) -> dict | None:
    ranked: list[tuple[int, dict]] = []
    for page in pages:
        title = page.get("title", "")
        if REJECT.search(title):
            continue
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            continue
        mime = info.get("mime", "")
        if mime not in {"image/jpeg", "image/webp"}:
            continue
        width, height = int(info.get("width") or 0), int(info.get("height") or 0)
        if width < 900 or height < 560:
            continue
        meta = info.get("extmetadata") or {}
        licence = licence_ok(meta)
        if not licence:
            continue
        creator = plain(meta.get("Artist", {}).get("value")) or plain(
            meta.get("Credit", {}).get("value")
        )
        if not creator:
            continue
        description = plain(meta.get("ImageDescription", {}).get("value"))
        if require_relevant and not relevant(name, wiki, title, description):
            continue
        score = width * height
        if width >= height:
            score += 2_000_000
        if description:
            score += 100_000
        ranked.append(
            (
                score,
                {
                    "title": title,
                    "pageid": page.get("pageid"),
                    "url": info.get("thumburl") or info.get("url"),
                    "licence": licence,
                    "creator": creator[:200],
                    "description": description,
                    "width": width,
                    "height": height,
                },
            )
        )
    if not ranked:
        return None
    ranked.sort(key=lambda item: item[0], reverse=True)
    return ranked[0][1]


def crop(image: Image.Image, width: int, height: int) -> Image.Image:
    image = image.convert("RGB")
    target = width / height
    current = image.width / image.height
    if current > target:
        new_width = int(image.height * target)
        left = (image.width - new_width) // 2
        image = image.crop((left, 0, left + new_width, image.height))
    else:
        new_height = int(image.width / target)
        top = max(0, (image.height - new_height) // 5)
        image = image.crop((0, top, image.width, top + new_height))
    return image.resize((width, height), Image.Resampling.LANCZOS)


def alt_text(country: str, description: str) -> str:
    text = description.strip(" .")
    if len(text) >= 12 and not REJECT.search(text):
        clipped = text if len(text) <= 200 else text[:197].rsplit(" ", 1)[0] + "…"
        return clipped[0].upper() + clipped[1:]
    return f"A photograph from {country}"


def save_pair(slug: str, raw: bytes) -> None:
    image = Image.open(BytesIO(raw))
    PHOTOS.mkdir(parents=True, exist_ok=True)
    crop(image, 840, 560).save(PHOTOS / f"{slug}.webp", "WEBP", quality=78, method=6)
    crop(image, 480, 320).save(
        PHOTOS / f"{slug}-card.webp", "WEBP", quality=76, method=6
    )


def queries(slug: str, name: str) -> list[str]:
    title = WIKI.get(slug, name)
    return [
        f'"{title}" landscape -stamp -flag -map',
        f'"{title}" landmark -stamp -flag -map',
        f'"{name}" tourism -stamp -flag -map',
        f'"{title}" cityscape -stamp -flag -map',
        f'"{title}" beach -stamp -flag -map',
        f'"{title}" island -stamp -flag -map',
        f'"{name}" skyline -stamp -flag -map',
    ]


def categories(slug: str, name: str) -> list[str]:
    title = WIKI.get(slug, name)
    names = [title, name]
    found: list[str] = []
    for item in names:
        found.extend(
            [
                f"Landscapes of {item}",
                f"Landscapes of the {item}",
                f"Visitor attractions in {item}",
                f"Visitor attractions in the {item}",
                f"Tourism in {item}",
                f"Tourism in the {item}",
                f"Beaches of {item}",
                f"Beaches of the {item}",
            ]
        )
    return found


def fetch_one(slug: str, name: str) -> dict | None:
    wiki = WIKI.get(slug, name)
    seen: set[int] = set()
    pages: list[dict] = []
    for category in categories(slug, name):
        for page in category_files(category):
            pageid = page.get("pageid")
            if pageid in seen:
                continue
            seen.add(pageid)
            pages.append(page)
        chosen = pick(pages, name, wiki, require_relevant=False)
        if chosen:
            save_pair(slug, get(chosen["url"]))
            chosen["alt"] = alt_text(name, chosen["description"] or chosen["title"])
            chosen["slug"] = slug
            chosen["name"] = name
            chosen["source"] = (
                f"https://commons.wikimedia.org/wiki/Special:Redirect/page/{chosen['pageid']}"
            )
            chosen["licence_line"] = (
                f"{chosen['licence']}, Wikimedia Commons, owner review pending"
            )
            return chosen
        time.sleep(0.8)
    pages = []
    seen = set()
    for query in queries(slug, name):
        for page in search(query):
            pageid = page.get("pageid")
            if pageid in seen:
                continue
            seen.add(pageid)
            pages.append(page)
        chosen = pick(pages, name, wiki)
        if chosen:
            save_pair(slug, get(chosen["url"]))
            chosen["alt"] = alt_text(name, chosen["description"])
            chosen["slug"] = slug
            chosen["name"] = name
            chosen["source"] = (
                f"https://commons.wikimedia.org/wiki/Special:Redirect/page/{chosen['pageid']}"
            )
            chosen["licence_line"] = (
                f"{chosen['licence']}, Wikimedia Commons, owner review pending"
            )
            return chosen
        time.sleep(0.8)
    return None


def missing() -> list[tuple[str, str]]:
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    return [
        (country["slug"], country["name"])
        for country in data["countries"]
        if not country.get("photo")
    ]


def main() -> None:
    results: dict[str, dict] = {}
    failed: list[str] = []
    if MANIFEST.exists():
        previous = json.loads(MANIFEST.read_text(encoding="utf-8"))
        results = previous.get("photos", {})
        failed = previous.get("failed", [])
    for slug, name in missing():
        main_file = PHOTOS / f"{slug}.webp"
        card_file = PHOTOS / f"{slug}-card.webp"
        previous_item = results.get(slug)
        if (
            previous_item
            and main_file.exists()
            and card_file.exists()
            and not REJECT.search(previous_item.get("title", ""))
        ):
            print(f"skip {slug}")
            continue
        print(f"fetch {slug} ...", flush=True)
        try:
            chosen = fetch_one(slug, name)
        except Exception as error:  # noqa: BLE001 - keep going and record the miss
            print(f"error {slug}: {error}")
            failed.append(slug)
            continue
        if not chosen:
            print(f"none {slug}")
            failed.append(slug)
            continue
        results[slug] = chosen
        failed = [item for item in failed if item != slug]
        MANIFEST.write_text(
            json.dumps({"photos": results, "failed": failed}, indent=2),
            encoding="utf-8",
        )
        print(f"saved {slug}: {chosen['title']} ({chosen['licence']})")
        time.sleep(1.1)
    print(f"done photos={len(results)} failed={len(failed)}")


if __name__ == "__main__":
    main()
