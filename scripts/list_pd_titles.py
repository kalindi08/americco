import json
from pathlib import Path

data = json.loads(
    Path(r"C:\Projects\americco\docs\reports\pd-photo-candidates.json").read_text(
        encoding="utf-8"
    )
)
for slug, items in data.items():
    print("===", slug, len(items))
    for item in items:
        print(f"  {item['licence']:16} {item['width']}x{item['height']} {item['title']}")
