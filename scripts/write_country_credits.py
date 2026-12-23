"""Write bundled country photograph credits from the destination content file."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "apps/api/app/destinations/content.json"
OUT = ROOT / "apps/web/features/destinations/country-credits.ts"


def main() -> None:
    photos = json.loads(CONTENT.read_text(encoding="utf-8"))["photos"]
    lines = [
        "export type CountryCredit = {",
        "  creator: string;",
        "  licence: string;",
        "  source: string;",
        "};",
        "",
        "export const countryCredits: Record<string, CountryCredit> = {",
    ]
    for photo in photos:
        key = photo["key"]
        ident = key if key.isidentifier() else json.dumps(key)
        lines.append(f"  {ident}: {{")
        lines.append(f"    creator: {json.dumps(photo['creator'], ensure_ascii=False)},")
        lines.append(f"    licence: {json.dumps(photo['licence'], ensure_ascii=False)},")
        lines.append(f"    source: {json.dumps(photo['source'])},")
        lines.append("  },")
    lines.append("};")
    lines.append("")
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {len(photos)} credits")


if __name__ == "__main__":
    main()
