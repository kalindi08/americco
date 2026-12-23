"""Replace generic Commons alt text with the file title and country name."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "apps/api/app/destinations/content.json"
MANIFEST = ROOT / "docs/reports/country-photo-fetch.json"
MAP = ROOT / "apps/web/features/home/country-photos.ts"
GENERIC = re.compile(r"^(This is an image from|A photograph from )", re.I)


def better_alt(item: dict) -> str:
    title = item["title"].removeprefix("File:").rsplit(".", 1)[0].replace("_", " ")
    alt = title if item["name"].lower() in title.lower() else f"{title}, {item['name']}"
    return alt[:200]


def main() -> None:
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    changed: dict[str, str] = {}
    for photo in data["photos"]:
        item = manifest["photos"].get(photo["key"])
        if not item or not GENERIC.search(photo["alt"]):
            continue
        alt = better_alt(item)
        photo["alt"] = alt
        item["alt"] = alt
        changed[photo["key"]] = alt
    CONTENT.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    source = MAP.read_text(encoding="utf-8")
    for key, alt in changed.items():
        pattern = rf'(  (?:"{re.escape(key)}"|{re.escape(key)}): \{{[\s\S]*?alt: )"[^"]*"'
        source, count = re.subn(
            pattern, rf"\1{json.dumps(alt, ensure_ascii=False)}", source, count=1
        )
        if count != 1:
            raise SystemExit(f"Could not update alt for {key}")
    MAP.write_text(source, encoding="utf-8")
    print(f"updated {len(changed)}")
    for key, alt in changed.items():
        print(key, alt)


if __name__ == "__main__":
    main()
