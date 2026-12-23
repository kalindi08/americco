import json
import time
import urllib.parse
import urllib.request
from fetch_country_photos import API, UA

time.sleep(8)
params = {
    "action": "query",
    "generator": "search",
    "gsrsearch": "Masada",
    "gsrnamespace": "6",
    "gsrlimit": "5",
    "prop": "imageinfo",
    "iiprop": "url|size|mime|extmetadata",
    "format": "json",
}
url = API + "?" + urllib.parse.urlencode(params)
req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
with urllib.request.urlopen(req, timeout=40) as response:
    data = json.loads(response.read().decode("utf-8"))
print("keys", list(data))
print("error", data.get("error"))
print("pages", len((data.get("query") or {}).get("pages") or {}))
print(json.dumps(data)[:800])
