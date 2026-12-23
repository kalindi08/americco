"""Attach fetched country photographs to content.json and the web photo map."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "apps/api/app/destinations/content.json"
MANIFEST = ROOT / "docs/reports/country-photo-fetch.json"
PHOTOS = ROOT / "apps/web/features/home/photos/countries"
MAP = ROOT / "apps/web/features/home/country-photos.ts"


def ident(slug: str) -> str:
    head, *tail = slug.split("-")
    return head + "".join(part.title() for part in tail)


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    photos = manifest["photos"]
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    known = {item["key"] for item in data["photos"]}
    added = 0
    for country in data["countries"]:
        slug = country["slug"]
        item = photos.get(slug)
        if not item:
            continue
        if not (PHOTOS / f"{slug}.webp").exists() or not (
            PHOTOS / f"{slug}-card.webp"
        ).exists():
            raise SystemExit(f"Missing cropped files for {slug}")
        country["photo"] = slug
        if slug not in known:
            data["photos"].append(
                {
                    "key": slug,
                    "alt": item["alt"][:200],
                    "creator": item["creator"][:200],
                    "licence": item["licence_line"][:200],
                    "source": item["source"],
                }
            )
            known.add(slug)
            added += 1
    CONTENT.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    source = MAP.read_text(encoding="utf-8")
    if "ghana from" not in source:
        imports: list[str] = []
        entries: list[str] = []
        for slug in sorted(photos):
            name = ident(slug)
            imports.append(f'import {name} from "./photos/countries/{slug}.webp";')
            imports.append(
                f'import {name}Compact from "./photos/countries/{slug}-card.webp";'
            )
            key = slug if slug.isidentifier() else json.dumps(slug)
            alt = json.dumps(photos[slug]["alt"][:200], ensure_ascii=False)
            entries.append(
                "\n".join(
                    [
                        f"  {key}: {{",
                        f"    main: {name},",
                        f"    compact: {name}Compact,",
                        f"    alt: {alt},",
                        "  },",
                    ]
                )
            )
        source = source.replace(
            'import newZealandCompact from "./photos/countries/new-zealand-card.webp";\n',
            'import newZealandCompact from "./photos/countries/new-zealand-card.webp";\n'
            + "\n".join(imports)
            + "\n",
        )
        source = source.replace(
            """  "new-zealand": {
    main: newZealand,
    compact: newZealandCompact,
    alt: "Mitre Peak rising over Milford Sound",
  },
}""",
            """  "new-zealand": {
    main: newZealand,
    compact: newZealandCompact,
    alt: "Mitre Peak rising over Milford Sound",
  },
"""
            + "\n".join(entries)
            + "\n}",
        )
        MAP.write_text(source, encoding="utf-8")
    print(f"photos added={added} mapped={len(photos)} failed={manifest.get('failed')}")


if __name__ == "__main__":
    main()
