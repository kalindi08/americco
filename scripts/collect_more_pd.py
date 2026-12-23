"""Collect extra public-domain candidates for weak country photographs."""

from __future__ import annotations

import json
import time
from pathlib import Path

from fetch_country_photos import category_files
from replace_pd_photos import ranked

OUT = Path(__file__).resolve().parents[1] / "docs/reports/pd-photo-candidates-more.json"
JOBS = {
    "israel": [
        "Masada",
        "Landscapes of Israel",
        "Dead Sea",
        "Sea of Galilee",
        "Caesarea Maritima",
        "Tel Aviv",
        "Judean Desert",
        "Negev",
        "Old City of Jerusalem",
    ],
    "nigeria": [
        "Zuma Rock",
        "Landscapes of Nigeria",
        "Lagos, Nigeria",
        "Abuja",
        "Olumo Rock",
        "Yankari Game Reserve",
        "Nigeria",
        "Views of Lagos",
    ],
    "monaco": [
        "Port Hercule",
        "Views of Monaco",
        "Monte Carlo",
        "Monaco-Ville",
        "Harbour of Monaco",
    ],
}


def main() -> None:
    report: dict[str, list[dict]] = {}
    for slug, categories in JOBS.items():
        pages = []
        for category in categories:
            print(f"{slug}: {category}", flush=True)
            try:
                pages.extend(category_files(category))
            except Exception as error:  # noqa: BLE001
                print(f"  skip {error}")
            time.sleep(2.0)
        options = ranked(pages)
        report[slug] = [
            {
                "title": item["title"],
                "licence": item["licence"],
                "width": item["width"],
                "height": item["height"],
                "pageid": item["pageid"],
                "url": item["url"],
                "creator": item["creator"],
                "description": item["description"][:180],
            }
            for item in options
        ]
        print(f"{slug}: {len(options)}", flush=True)
        for item in options[:20]:
            print(f"  {item['licence']:16} {item['width']}x{item['height']} {item['title']}")
    OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
