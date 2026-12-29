"""Download extra licensed bulk-catalogue photographs and write 3:2 WebP pairs."""

from __future__ import annotations

import json
import re
import time
import urllib.parse
from io import BytesIO
from pathlib import Path

from apply_israel_photos import API, crop, get, plain
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PACKAGE_PHOTOS = ROOT / "apps/web/features/home/photos/packages"
ISRAEL_PHOTOS = ROOT / "apps/web/features/home/photos/israel"
MANIFEST = ROOT / "docs/reports/bulk-photo-fetch.json"
ALLOWED = re.compile(r"CC BY(?:-SA)? (?:[1-4]\.0|2\.5)(?: [a-z]{2})?|CC0|Public domain|PDM")

# Search terms, not competitor copy. Each key needs a Commons landscape or attraction photo.
CHOSEN = {
    "india-delhi": ("India Gate New Delhi", "India Gate in New Delhi"),
    "india-delhi-lane": ("Humayun Tomb Delhi", "Humayun's Tomb in Delhi"),
    "india-agra": ("Agra Fort", "Agra Fort above the Yamuna"),
    "india-amritsar": ("Golden Temple Amritsar", "The Golden Temple in Amritsar"),
    "india-rishikesh": ("Rishikesh Ganga", "The Ganges at Rishikesh"),
    "india-nainital": ("Nainital lake", "Naini Lake in Nainital"),
    "india-manali": ("Manali Himachal", "The Beas valley around Manali"),
    "india-ladakh": ("Pangong Tso", "Pangong Tso in Ladakh"),
    "india-darjeeling": ("Darjeeling tea garden", "Tea gardens above Darjeeling"),
    "india-gangtok": ("Gangtok Sikkim", "Gangtok in the Sikkim hills"),
    "india-shillong": ("Shillong Meghalaya", "The hills around Shillong"),
    "india-kaziranga": ("Kaziranga rhinoceros", "A one-horned rhinoceros in Kaziranga"),
    "india-kolkata": ("Victoria Memorial Kolkata", "The Victoria Memorial in Kolkata"),
    "india-puri": ("Konark Sun Temple", "The Sun Temple at Konark"),
    "india-khajuraho": ("Khajuraho temple", "A temple at Khajuraho"),
    "india-jaisalmer": ("Jaisalmer fort", "Jaisalmer Fort above the desert town"),
    "india-ranthambore": ("Ranthambore tiger", "Ranthambore National Park"),
    "india-kutch": ("Rann of Kutch", "The white salt of the Rann of Kutch"),
    "india-hampi": ("Hampi Virupaksha", "The Virupaksha Temple at Hampi"),
    "india-mysore": ("Mysore Palace", "Mysore Palace at dusk"),
    "india-pondicherry": ("Pondicherry beach", "The Pondicherry seafront"),
    "india-ooty": ("Ooty lake", "Ooty Lake in the Nilgiris"),
    "india-munnar": ("Munnar tea", "Tea estates in Munnar"),
    "india-wayanad": ("Wayanad hills", "The hills of Wayanad"),
    "india-hyderabad": ("Charminar Hyderabad", "Charminar in Hyderabad"),
    "india-spiti": ("Key Monastery Spiti", "Key Monastery in Spiti"),
    "india-corbett": ("Jim Corbett National Park", "Forest in Jim Corbett National Park"),
    "india-lakshadweep": ("Lakshadweep lagoon", "A lagoon in Lakshadweep"),
    "india-gokarna": ("Gokarna beach", "Om Beach at Gokarna"),
    "india-coorg": ("Coorg coffee", "Coffee hills in Coorg"),
    "india-alleppey": ("Alleppey backwaters", "Backwaters at Alleppey"),
    "india-pushkar": ("Pushkar lake", "Pushkar Lake"),
    "india-orchha": ("Orchha palace", "The palaces of Orchha"),
    "india-bodh-gaya": ("Mahabodhi Temple", "The Mahabodhi Temple at Bodh Gaya"),
    "india-sundarbans": ("Sundarbans", "Mangroves in the Sundarbans"),
    "india-kanyakumari": ("Kanyakumari", "The shore at Kanyakumari"),
    "israel-tiberias": ("Tiberias Sea of Galilee", "Tiberias on the Sea of Galilee"),
    "israel-mitzpe": ("Mitzpe Ramon crater", "The Ramon Crater at Mitzpe Ramon"),
    "israel-jaffa": ("Jaffa port Tel Aviv", "The old port of Jaffa"),
    "israel-timna": ("Timna Park Israel", "Sandstone formations in Timna Park"),
    "israel-carmel": ("Mount Carmel Haifa", "Mount Carmel above Haifa"),
    "israel-bahai": ("Bahai gardens Haifa", "The Bahai gardens in Haifa"),
    "uae-dubai": ("Dubai Marina", "Dubai Marina at dusk"),
    "uae-abudhabi": ("Sheikh Zayed Grand Mosque", "Sheikh Zayed Grand Mosque in Abu Dhabi"),
    "thailand-chiang-mai": ("Chiang Mai temple", "A temple in Chiang Mai"),
    "thailand-samui": ("Koh Samui beach", "A beach on Koh Samui"),
    "vietnam-hanoi": ("Hoan Kiem Lake Hanoi", "Hoan Kiem Lake in Hanoi"),
    "vietnam-hoi-an": ("Hoi An lanterns", "Lanterns in Hoi An old town"),
    "japan-tokyo": ("Tokyo skyline", "The Tokyo skyline"),
    "japan-kyoto": ("Fushimi Inari Kyoto", "Torii gates at Fushimi Inari in Kyoto"),
    "sri-lanka-south": ("Galle Fort", "Galle Fort on the Sri Lankan coast"),
    "nepal-kathmandu": ("Boudhanath Kathmandu", "Boudhanath stupa in Kathmandu"),
    "bhutan-thimphu": ("Thimphu Bhutan", "Thimphu in the Bhutan hills"),
    "maldives-lagoon": ("Maldives overwater", "Overwater villas in a Maldives lagoon"),
    "oman-muscat": ("Mutrah Corniche Muscat", "Mutrah Corniche in Muscat"),
    "egypt-luxor": ("Karnak Luxor", "Karnak Temple in Luxor"),
    "morocco-marrakech": ("Jemaa el-Fnaa", "Jemaa el-Fnaa in Marrakech"),
    "kenya-mara": ("Maasai Mara", "Open plains of the Maasai Mara"),
    "tanzania-serengeti": ("Serengeti", "The Serengeti plains"),
    "south-africa-cape": ("Table Mountain Cape Town", "Table Mountain above Cape Town"),
    "france-nice": ("Nice Promenade", "The Promenade des Anglais in Nice"),
    "italy-venice": ("Venice Grand Canal", "The Grand Canal in Venice"),
    "spain-barcelona": ("Sagrada Familia", "The Sagrada Familia in Barcelona"),
    "portugal-lisbon": ("Lisbon tram", "A tram on a Lisbon street"),
    "uk-london": ("Tower Bridge London", "Tower Bridge in London"),
    "uk-edinburgh": ("Edinburgh Castle", "Edinburgh Castle on the rock"),
    "usa-california": ("Golden Gate Bridge", "The Golden Gate Bridge in San Francisco"),
    "australia-sydney": ("Sydney Opera House", "The Sydney Opera House"),
    "nz-queenstown": ("Queenstown New Zealand", "Queenstown on Lake Wakatipu"),
    "canada-banff": ("Lake Louise Banff", "Lake Louise in Banff"),
    "peru-cusco": ("Machu Picchu", "Machu Picchu above the cloud forest"),
    "mexico-cancun": ("Tulum ruins", "The clifftop ruins at Tulum"),
    "cambodia-angkor": ("Angkor Wat sunrise", "Angkor Wat at sunrise"),
    "philippines-palawan": ("El Nido Palawan", "Limestone islands in El Nido"),
    "croatia-dubrovnik": ("Dubrovnik walls", "The walls of Dubrovnik"),
    "iceland-south": ("Skogafoss", "Skogafoss waterfall in Iceland"),
    "uzbekistan-samarkand": ("Registan Samarkand", "The Registan in Samarkand"),
    "georgia-tbilisi": ("Tbilisi old town", "The old town of Tbilisi"),
    "qatar-doha": ("Doha skyline", "The Doha skyline"),
    "seychelles-beach": ("Anse Source dArgent", "Anse Source d'Argent in the Seychelles"),
    "indonesia-java": ("Borobudur", "Borobudur temple in Java"),
    "malaysia-penang": ("George Town Penang", "Street art in George Town, Penang"),
    "greece-crete": ("Chania Crete", "The Venetian harbour at Chania"),
    "czech-prague": ("Charles Bridge Prague", "Charles Bridge in Prague"),
    "austria-vienna": ("Schonbrunn Vienna", "Schonbrunn Palace in Vienna"),
    "netherlands-amsterdam": ("Amsterdam canals", "Canal houses in Amsterdam"),
    "hungary-budapest": ("Parliament Budapest", "The Hungarian Parliament on the Danube"),
    "ireland-west": ("Cliffs of Moher", "The Cliffs of Moher"),
    "norway-fjord": ("Geirangerfjord", "Geirangerfjord in Norway"),
    "jordan-wadi-rum": ("Wadi Rum", "Sandstone mountains in Wadi Rum"),
    "south-korea-seoul": ("Gyeongbokgung Seoul", "Gyeongbokgung Palace in Seoul"),
    "china-beijing": ("Forbidden City Beijing", "The Forbidden City in Beijing"),
    "brazil-rio": ("Christ the Redeemer Rio", "Christ the Redeemer above Rio de Janeiro"),
    "argentina-iguazu": ("Iguazu Falls", "Iguazu Falls"),
    "chile-atacama": ("Atacama Desert", "The Atacama Desert"),
    "fiji-islands": ("Fiji lagoon", "A lagoon in Fiji"),
    "mauritius-north": ("Grand Baie Mauritius", "Grand Baie in Mauritius"),
    "rwanda-hills": ("Kigali Rwanda", "Hills around Kigali"),
    "botswana-delta": ("Okavango Delta", "The Okavango Delta"),
    "namibia-sossus": ("Sossusvlei", "Dunes at Sossusvlei"),
    "laos-luang": ("Luang Prabang", "Luang Prabang on the Mekong"),
    "oman-desert": ("Wahiba Sands", "Dunes in the Wahiba Sands"),
    "egypt-cairo": ("Khan el-Khalili", "Khan el-Khalili in Cairo"),
    "morocco-fes": ("Fes medina", "The medina of Fes"),
    "kenya-amboseli": ("Amboseli elephants", "Elephants in Amboseli"),
    "tanzania-zanzibar": ("Stone Town Zanzibar", "Stone Town in Zanzibar"),
    "south-africa-kruger": ("Kruger National Park", "Wildlife country in Kruger"),
    "france-loire": ("Chateau de Chenonceau", "Chenonceau on the Cher"),
    "italy-amalfi": ("Positano Amalfi", "Positano on the Amalfi Coast"),
    "spain-andalusia": ("Alhambra Granada", "The Alhambra in Granada"),
    "portugal-porto": ("Porto Ribeira", "The Ribeira waterfront in Porto"),
    "usa-arizona": ("Antelope Canyon", "Antelope Canyon in Arizona"),
    "australia-reef": ("Great Barrier Reef", "Reef water off Queensland"),
    "canada-quebec": ("Old Quebec", "Old Quebec above the St Lawrence"),
    "peru-lima": ("Lima coast", "The cliffs of Miraflores in Lima"),
    "mexico-mexico-city": ("Zocalo Mexico City", "The Zocalo in Mexico City"),
    "cambodia-phnom": ("Phnom Penh river", "The riverfront in Phnom Penh"),
    "philippines-manila": ("Intramuros Manila", "Intramuros in Manila"),
    "croatia-plitvice": ("Plitvice Lakes", "Plitvice Lakes"),
    "japan-osaka": ("Osaka Castle", "Osaka Castle"),
    "vietnam-saigon": ("Ho Chi Minh City", "The Saigon riverfront"),
    "sri-lanka-hills": ("Tea plantation Sri Lanka", "Tea country in the Sri Lankan hills"),
    "nepal-pokhara": ("Phewa Lake Pokhara", "Phewa Lake in Pokhara"),
    "bhutan-paro": ("Paro valley Bhutan", "The Paro valley"),
    "maldives-male": ("Male Maldives", "Male and its harbour"),
    "india-dharamshala": ("McLeod Ganj", "McLeod Ganj above Dharamshala"),
    "india-shimla": ("Shimla ridge", "The Ridge in Shimla"),
    "india-mussoorie": ("Mussoorie hills", "The hills of Mussoorie"),
    "india-lucknow": ("Bara Imambara", "Bara Imambara in Lucknow"),
    "india-ahmedabad": ("Sabarmati Ashram", "Sabarmati Ashram in Ahmedabad"),
    "india-gir": ("Gir lion", "Gir forest in Gujarat"),
    "india-bengaluru": ("Bangalore palace", "Bangalore Palace"),
    "india-chennai": ("Marina Beach Chennai", "Marina Beach in Chennai"),
    "india-kochi": ("Fort Kochi nets", "Chinese fishing nets at Fort Kochi"),
    "india-varkala": ("Varkala cliff", "The cliff beach at Varkala"),
    "india-tirupati": ("Tirumala temple", "Tirumala temple town"),
    "india-bikaner": ("Junagarh Fort", "Junagarh Fort in Bikaner"),
    "india-mount-abu": ("Dilwara temples", "Dilwara temples at Mount Abu"),
    "india-kanha": ("Kanha National Park", "Sal forest in Kanha"),
    "india-bandhavgarh": ("Bandhavgarh", "Bandhavgarh fort hill"),
    "india-chopta": ("Chopta Uttarakhand", "Meadows at Chopta"),
    "india-ayodhya": ("Ayodhya ghats", "Ghats at Ayodhya"),
    "india-madurai": ("Meenakshi gopuram", "A gopuram of the Meenakshi temple"),
}


def allowed(licence: str) -> bool:
    return ALLOWED.fullmatch(licence.strip()) is not None


def search(query: str, used_pages: set[object]) -> dict | None:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": query,
            "gsrnamespace": "6",
            "gsrlimit": "20",
            "prop": "imageinfo",
            "iiprop": "url|mime|size|extmetadata",
            "iiurlwidth": "1600",
        }
    )
    data = json.loads(get(API + "?" + params).decode())
    pages = list((data.get("query") or {}).get("pages", {}).values())
    if not pages:
        time.sleep(8)
        data = json.loads(get(API + "?" + params).decode())
        pages = list((data.get("query") or {}).get("pages", {}).values())
    pages.sort(key=lambda page: page.get("index", 99))
    for page in pages:
        if page.get("pageid") in used_pages:
            continue
        info = (page.get("imageinfo") or [None])[0]
        if not info:
            continue
        mime = info.get("mime") or ""
        if mime not in {"image/jpeg", "image/png", "image/webp"}:
            continue
        meta = info.get("extmetadata") or {}
        licence = (meta.get("LicenseShortName") or {}).get("value", "")
        if not allowed(licence) or not plain((meta.get("Artist") or {}).get("value", "")):
            continue
        width = int(info.get("width") or 0)
        height = int(info.get("height") or 0)
        if width and height and width < height:
            continue
        return page
    return None


def main() -> None:
    PACKAGE_PHOTOS.mkdir(parents=True, exist_ok=True)
    ISRAEL_PHOTOS.mkdir(parents=True, exist_ok=True)
    existing = []
    if MANIFEST.exists():
        existing = json.loads(MANIFEST.read_text(encoding="utf-8"))
    done = {row["key"]: row for row in existing}
    manifest = list(existing)
    used_pages = {row.get("pageid") for row in existing}
    for key, (query, alt) in CHOSEN.items():
        folder = ISRAEL_PHOTOS if key.startswith("israel-") else PACKAGE_PHOTOS
        main_path = folder / f"{key}.webp"
        card_path = folder / f"{key}-card.webp"
        if key in done and main_path.exists() and card_path.exists():
            print("keep", key)
            continue
        page = search(query, used_pages)
        time.sleep(1.6)
        if page is None:
            simpler = " ".join(query.split()[:2])
            page = search(simpler, used_pages)
            time.sleep(1.6)
        if page is None:
            print("MISS", key, query)
            continue
        info = page["imageinfo"][0]
        meta = info.get("extmetadata") or {}
        thumb = info.get("thumburl") or info["url"]
        image = Image.open(BytesIO(get(thumb)))
        crop(image, 1280, 854).save(main_path, "WEBP", quality=82)
        crop(image, 640, 427).save(card_path, "WEBP", quality=80)
        record = {
            "key": key,
            "title": page.get("title", query),
            "alt": alt,
            "creator": plain((meta.get("Artist") or {}).get("value", ""))[:200],
            "licence": (
                (meta.get("LicenseShortName") or {}).get("value", "")
                + ", Wikimedia Commons, owner review pending"
            )[:200],
            "source": f"https://commons.wikimedia.org/wiki/Special:Redirect/page/{page['pageid']}",
            "pageid": page["pageid"],
        }
        used_pages.add(page["pageid"])
        done[key] = record
        manifest = [row for row in manifest if row["key"] != key] + [record]
        MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(record["key"], record["licence"], record["pageid"])
    print("saved", len(manifest), "of", len(CHOSEN))


if __name__ == "__main__":
    main()
