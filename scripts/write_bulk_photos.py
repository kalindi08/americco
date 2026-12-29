"""Write bulk-photos.ts from downloaded catalogue photographs."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs/reports/bulk-photo-fetch.json"
OUT = ROOT / "apps/web/features/home/bulk-photos.ts"
PACKAGE_DIR = ROOT / "apps/web/features/home/photos/packages"
ISRAEL_DIR = ROOT / "apps/web/features/home/photos/israel"


def ident(key: str) -> str:
    parts = re.split(r"[^a-z0-9]+", key)
    name = parts[0] + "".join(part.title() for part in parts[1:])
    if name[0].isdigit():
        name = "photo" + name
    return name


def main() -> None:
    rows = json.loads(MANIFEST.read_text(encoding="utf-8"))
    catalog = json.loads((ROOT / "apps/api/app/catalog/research.json").read_text(encoding="utf-8"))
    used = {row["key"] for row in catalog["photos"]}
    if len({row["key"] for row in rows}) != len(rows):
        raise ValueError("Duplicate bulk photo keys")
    imports: list[str] = []
    entries: list[str] = []
    for row in rows:
        key = row["key"]
        folder = "israel" if key.startswith("israel-") else "packages"
        disk = ISRAEL_DIR if folder == "israel" else PACKAGE_DIR
        if key not in used:
            continue
        for suffix in (".webp", "-card.webp"):
            if not (disk / f"{key}{suffix}").is_file():
                raise FileNotFoundError(disk / f"{key}{suffix}")
        name = ident(key)
        imports.append(f'import {name} from "./photos/{folder}/{key}.webp";')
        imports.append(f'import {name}Card from "./photos/{folder}/{key}-card.webp";')
        alt = row["alt"].replace("\\", "\\\\").replace('"', '\\"')
        entries.append(
            f'  "{key}": {{\n    main: {name},\n    compact: {name}Card,\n    alt: "{alt}",\n  }},'
        )
    body = (
        'import type { StaticImageData } from "next/image";\n'
        + "\n".join(imports)
        + "\n\ntype Photo = {\n  main: StaticImageData;\n"
        + "  compact: StaticImageData;\n  alt: string;\n};\n\n"
        + "export const bulkPhotos = {\n"
        + "\n".join(entries)
        + "\n} satisfies Record<string, Photo>;\n"
    )
    OUT.write_text(body, encoding="utf-8")
    print("wrote", OUT, "keys", len(entries))


if __name__ == "__main__":
    main()
