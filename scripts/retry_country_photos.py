"""Retry missing or unsuitable country photographs and keep the manifest current."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_country_photos import MANIFEST, fetch_one

REDO = [
    ("comoros", "Comoros"),
    ("equatorial-guinea", "Equatorial Guinea"),
    ("guyana", "Guyana"),
    ("kiribati", "Kiribati"),
    ("micronesia", "Micronesia"),
    ("nauru", "Nauru"),
    ("saint-kitts-and-nevis", "Saint Kitts and Nevis"),
    ("saint-vincent-and-the-grenadines", "Saint Vincent and the Grenadines"),
    ("turkmenistan", "Turkmenistan"),
    ("tuvalu", "Tuvalu"),
    ("kuwait", "Kuwait"),
    ("moldova", "Moldova"),
    ("palau", "Palau"),
    ("israel", "Israel"),
    ("hungary", "Hungary"),
    ("monaco", "Monaco"),
    ("nigeria", "Nigeria"),
]


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    photos = manifest["photos"]
    for slug, name in REDO:
        print(f"retry {slug} ...", flush=True)
        try:
            chosen = fetch_one(slug, name)
        except Exception as error:  # noqa: BLE001
            print(f"error {slug}: {error}")
            time.sleep(20)
            continue
        if not chosen:
            print(f"none {slug}")
            continue
        photos[slug] = chosen
        print(f"saved {slug}: {chosen['title']}")
        manifest["failed"] = [item for item, _ in REDO if item not in photos]
        MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        time.sleep(1.5)
    manifest["failed"] = [item for item, _ in REDO if item not in photos]
    MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"done photos={len(photos)} failed={manifest['failed']}")


if __name__ == "__main__":
    main()
