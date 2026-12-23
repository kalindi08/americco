"""Replace a few country photographs that were close-ups, crowds or watermarked."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_country_photos import (
    MANIFEST,
    WIKI,
    alt_text,
    get,
    pick,
    save_pair,
    search,
)

TARGETS = {
    "israel": ("Israel", ["Masada Israel", "Jerusalem Israel landscape", "Dead Sea Israel"]),
    "hungary": (
        "Hungary",
        ["Budapest Parliament Hungary", "Danube Budapest", "Hungary landscape Budapest"],
    ),
    "monaco": ("Monaco", ["Port Hercules Monaco", "Monaco harbour", "Monte Carlo Monaco"]),
    "nigeria": ("Nigeria", ["Zuma Rock Nigeria", "Lagos Nigeria skyline", "Nigeria landscape"]),
}


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    for slug, (name, queries) in TARGETS.items():
        current = manifest["photos"][slug]["title"]
        chosen = None
        for query in queries:
            pages = [page for page in search(query) if page.get("title") != current]
            chosen = pick(pages, name, WIKI.get(slug, name), require_relevant=False)
            if chosen and chosen["title"] != current:
                break
            chosen = None
            time.sleep(1)
        if not chosen:
            print(f"none {slug}")
            continue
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
        manifest["photos"][slug] = chosen
        print(f"saved {slug}: {chosen['title']}")
        time.sleep(1.2)
    MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
