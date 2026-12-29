"""Report research photo keys missing from the frontend photography maps."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT / "apps/api/app/catalog/research.json"
MAPS = [
    ROOT / "apps/web/features/home/photography.tsx",
    ROOT / "apps/web/features/home/country-photos.ts",
    ROOT / "apps/web/features/home/package-photos.ts",
    ROOT / "apps/web/features/home/israel-photos.ts",
    ROOT / "apps/web/features/home/bulk-photos.ts",
]


def main() -> None:
    research = json.loads(RESEARCH.read_text(encoding="utf-8"))
    used = sorted({key for package in research["packages"] for key in package["photos"]})
    credits = json.loads(
        (ROOT / "apps/web/features/catalog/photo-credits.json").read_text(encoding="utf-8")
    )
    for photo in research["photos"]:
        item = credits[photo["key"]]
        if (
            item["source"] != photo["source"]
            or item["licence"] != photo["licence"].split(",")[0]
            or not item["creator"]
            or not item["terms"].startswith("https://")
        ):
            raise ValueError(f"Missing or stale rights details for {photo['key']}")
    mapped: set[str] = set()
    for path in MAPS:
        source = path.read_text(encoding="utf-8")
        imports = dict(re.findall(r'import (\w+) from "(\./photos/[^"]+\.webp)"', source))
        for key, main, compact in re.findall(
            r'^\s*"?([\w-]+)"?:\s*\{\s*main:\s*(\w+),\s*compact:\s*(\w+),', source, re.M
        ):
            if key not in used:
                continue
            for name in (main, compact):
                image = path.parent / imports[name]
                with image.open("rb") as stream:
                    header = stream.read(12)
                if header[:4] != b"RIFF" or header[8:] != b"WEBP":
                    raise ValueError(f"Invalid WebP file: {image}")
            mapped.add(key)
    if missing := sorted(set(used) - mapped):
        raise ValueError(f"Unmapped photo keys: {missing}")
    print("used", len(used))
    print("photos", len(research["photos"]))
    print(
        "obs",
        sum(len(package.get("market_observations") or []) for package in research["packages"]),
    )
    print("priced", sum(1 for package in research["packages"] if package.get("price")))


if __name__ == "__main__":
    main()
