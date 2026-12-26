"""Write the researched draft catalogue. Run from apps/api: python -m app.catalog.build_research"""

from __future__ import annotations

import json
from pathlib import Path

OUT = Path(__file__).with_name("research.json")

PHOTOS = [
    {
        "key": "israel",
        "alt": "View across the Sea of Galilee toward the hills of Israel",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/146355876",
        "licence": "CC0, Wikimedia Commons, owner review pending",
        "creator": "Rakoon",
    },
    {
        "key": "israel-jerusalem",
        "alt": "Old city walls and the Tower of David in Jerusalem",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/89476402",
        "licence": "CC BY-SA 4.0, Wikimedia Commons, owner review pending",
        "creator": "Pudelek",
    },
    {
        "key": "israel-tel-aviv",
        "alt": "Tel Aviv beach and skyline on the Mediterranean coast",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/143804129",
        "licence": "CC BY 2.5, Wikimedia Commons, owner review pending",
        "creator": "ענת פרנק גורלי",
    },
    {
        "key": "israel-nazareth",
        "alt": "The Basilica of the Annunciation in Nazareth",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/35424145",
        "licence": "CC BY-SA 2.0, Wikimedia Commons, owner review pending",
        "creator": "Dan Lundberg",
    },
    {
        "key": "israel-dead-sea",
        "alt": "The Dead Sea seen from the Judean desert",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/33362598",
        "licence": "CC BY 2.5, Wikimedia Commons, owner review pending",
        "creator": "Boaz Dolev",
    },
    {
        "key": "india",
        "alt": "The Taj Mahal in Agra beyond its long garden pool",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/11293223",
        "licence": "CC BY-SA 4.0, Wikimedia Commons, owner review pending",
        "creator": "Yann; edited by King of Hearts",
    },
    {
        "key": "jaipur",
        "alt": "The pink arches of Hawa Mahal in Jaipur",
        "source": "https://unsplash.com/photos/hawa-mahal-facade-in-jaipur-hoYdNJdamBY",
        "licence": "Unsplash License, owner review pending",
        "creator": "Digvijay Tiwari",
    },
    {
        "key": "bali",
        "alt": "The lakeside temple of Ulun Danu Beratan in Bali",
        "source": "https://unsplash.com/photos/brown-and-green-temple-near-body-of-water-under-blue-and-white-cloudy-sky-during-daytime-bnMPFPuSCI0",
        "licence": "Unsplash License, owner review pending",
        "creator": "Guillaume Marques",
    },
    {
        "key": "temple",
        "alt": "A temple in morning mist on a lake in Bali",
        "source": "https://unsplash.com/photos/pura-ulun-danu-bratan-temple-bali-WbDevcvGhMs",
        "licence": "Unsplash License, owner review pending",
        "creator": "Arya Krisdyantara",
    },
    {
        "key": "thailand",
        "alt": "A long-tail boat in the shallows of Krabi",
        "source": "https://unsplash.com/photos/a-traditional-thai-boat-floats-in-clear-turquoise-water-6b5IMhP0uIc",
        "licence": "Unsplash License, owner review pending",
        "creator": "Margo Evardson",
    },
    {
        "key": "cappadocia",
        "alt": "Hot air balloons over the valleys of Cappadocia",
        "source": "https://unsplash.com/photos/hot-air-balloons-float-over-a-mountainous-landscape-at-sunrise-ihu2T3dzRkA",
        "licence": "Unsplash License, owner review pending",
        "creator": "john_cameron",
    },
    {
        "key": "switzerland",
        "alt": "The Matterhorn reflected in an alpine lake",
        "source": "https://unsplash.com/photos/snow-capped-matterhorn-reflecting-in-a-tranquil-alpine-lake-dcbzsDTWNBw",
        "licence": "Unsplash License, owner review pending",
        "creator": "poli_graphy",
    },
    {
        "key": "france",
        "alt": "Mont-Saint-Michel and its abbey rising from the bay",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/79528206",
        "licence": "CC BY-SA 4.0, Wikimedia Commons, owner review pending",
        "creator": "Amaustan",
    },
    {
        "key": "mauritius",
        "alt": "Le Morne Brabant peninsula and its lagoon from the air",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/148043211",
        "licence": "CC BY 2.0, Wikimedia Commons, owner review pending",
        "creator": "dronepicr",
    },
    {
        "key": "singapore",
        "alt": "Marina Bay in Singapore at dusk",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/81619823",
        "licence": "CC BY-SA 4.0, Wikimedia Commons, owner review pending",
        "creator": "Basile Morin",
    },
    {
        "key": "malaysia",
        "alt": "The Petronas Towers above the Kuala Lumpur skyline",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/37651385",
        "licence": "CC BY-SA 3.0, Wikimedia Commons, owner review pending",
        "creator": "CEphoto, Uwe Aranas",
    },
    {
        "key": "united-states",
        "alt": "Layered rock walls of the Grand Canyon",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/73619388",
        "licence": "CC BY 3.0, Wikimedia Commons, owner review pending",
        "creator": "Lennart Sikkema",
    },
    {
        "key": "turkiye",
        "alt": "Hagia Sophia and its minarets in Istanbul",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/71442817",
        "licence": "CC BY-SA 3.0, Wikimedia Commons, owner review pending",
        "creator": "Adli Wahid",
    },
    {
        "key": "indonesia",
        "alt": "The spires of Prambanan temple in Java",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/43357334",
        "licence": "CC BY-SA 3.0, Wikimedia Commons, owner review pending",
        "creator": "CEphoto, Uwe Aranas",
    },
    {
        "key": "jordan",
        "alt": "Ad Deir, the Monastery carved into the rock at Petra",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/29674565",
        "licence": "CC BY-SA 3.0, Wikimedia Commons, owner review pending",
        "creator": "Azurfrog",
    },
    {
        "key": "egypt",
        "alt": "The pyramids of Giza",
        "source": "https://commons.wikimedia.org/wiki/Special:Redirect/page/40998161",
        "licence": "CC BY-SA 4.0, Wikimedia Commons, owner review pending",
        "creator": "KennyOMG",
    },
]


def days(*pairs: tuple[str, str]) -> list[dict[str, str | int]]:
    return [
        {"day": index, "title": title, "description": text}
        for index, (title, text) in enumerate(pairs, start=1)
    ]


def package(**row: object) -> dict[str, object]:
    itinerary = row["itinerary"]
    assert isinstance(itinerary, list)
    row.setdefault("status", "draft")
    row.setdefault("rank", 100)
    row.setdefault("inclusions", ["Draft itinerary for editor review", "Price on request"])
    row.setdefault(
        "exclusions",
        ["International flights unless later confirmed", "Travel insurance", "Personal expenses"],
    )
    row["duration_days"] = len(itinerary)
    return row


PACKAGES = [
    package(
        slug="jerusalem-old-city-draft",
        country="israel",
        title="Jerusalem Old City and nearby hills",
        style="culture",
        overview=(
            "A draft city stay built around the Old City quarters, the Mount of Olives and a slower "
            "day for museums. It does not claim current departures or entry conditions."
        ),
        photos=["israel-jerusalem", "israel"],
        categories=["israel", "pilgrimage"],
        source_urls=[
            "https://www.gov.il/en/departments/ministry_of_tourism",
            "https://whc.unesco.org/en/list/148/",
        ],
        itinerary=days(
            ("Arrive in Jerusalem", "Airport transfer and an evening walk outside the walls."),
            (
                "Old City quarters",
                "Jaffa Gate, the Armenian, Jewish, Muslim and Christian quarters.",
            ),
            (
                "Mount of Olives",
                "Viewpoints over the Old City and nearby churches, with time to rest.",
            ),
            ("Museums and markets", "Israel Museum or a local market, depending on opening days."),
            ("Depart Jerusalem", "Hotel checkout and transfer for the onward journey."),
        ),
    ),
    package(
        slug="galilee-nazareth-draft",
        country="israel",
        title="Galilee and Nazareth",
        style="culture",
        overview=(
            "A northern circuit covering Nazareth, the Sea of Galilee shore and a day around Capernaum. "
            "Operating conditions need editor confirmation before publication."
        ),
        photos=["israel-nazareth", "israel"],
        categories=["israel", "pilgrimage"],
        source_urls=[
            "https://www.gov.il/en/departments/ministry_of_tourism",
            "https://www.nazareth.muni.il/",
        ],
        itinerary=days(
            (
                "Arrive and transfer north",
                "Travel from the arrival airport toward Nazareth or Tiberias.",
            ),
            ("Nazareth", "Basilica of the Annunciation and the old market streets."),
            ("Sea of Galilee", "Shore towns and a lakeside afternoon."),
            ("Capernaum and nearby sites", "Northern shore visits, subject to opening hours."),
            ("Free morning", "Optional boat ride or rest day by the lake."),
            ("Depart", "Transfer to the airport or onward city."),
        ),
    ),
    package(
        slug="dead-sea-judean-desert-draft",
        country="israel",
        title="Dead Sea and the Judean desert",
        style="culture",
        overview=(
            "A short desert stay with Masada at sunrise, a Dead Sea shore visit and a return through "
            "Jerusalem. Confirm access and safety notes before any public listing."
        ),
        photos=["israel-dead-sea", "israel-jerusalem"],
        categories=["israel"],
        source_urls=[
            "https://www.parks.org.il/en/",
            "https://whc.unesco.org/en/list/1040/",
        ],
        itinerary=days(
            ("Arrive and descend to the desert", "Transfer toward the Dead Sea hotel area."),
            ("Masada", "Early visit to the plateau, then return to the shore."),
            ("Dead Sea shore", "Float or walk the shoreline, with sun protection and hydration."),
            ("Ein Gedi or rest", "Oasis walk if open, otherwise a slower hotel day."),
            ("Depart via Jerusalem", "Morning transfer and onward departure."),
        ),
    ),
    package(
        slug="golden-triangle-draft",
        country="india",
        city="new-delhi",
        title="Golden Triangle: Delhi, Agra and Jaipur",
        style="culture",
        overview=(
            "A classic north India circuit covering Delhi monuments, the Taj Mahal in Agra and Jaipur's "
            "walled city. Travel times are indicative until an editor confirms the route."
        ),
        photos=["india", "jaipur"],
        categories=["india"],
        source_urls=[
            "https://www.incredibleindia.org/",
            "https://whc.unesco.org/en/list/252/",
        ],
        itinerary=days(
            ("Arrive in Delhi", "Airport transfer and rest after the flight."),
            ("Old and New Delhi", "Jama Masjid area, Rajpath viewpoints and a museum stop."),
            ("Delhi to Agra", "Road or rail to Agra and an evening view of the Taj gardens area."),
            ("Taj Mahal and Agra Fort", "Morning Taj visit, then Agra Fort before travelling on."),
            ("Jaipur", "Amber Fort and the old city bazaars."),
            ("Return to Delhi and depart", "Drive or train back to Delhi for the outbound flight."),
        ),
    ),
    package(
        slug="rajasthan-lakes-draft",
        country="india",
        city="rajasthan",
        title="Rajasthan forts and lakes",
        style="culture",
        overview=(
            "Jaipur, Jodhpur and Udaipur in one draft circuit. Palace hotels and live event dates are "
            "not assumed."
        ),
        photos=["jaipur", "india"],
        categories=["india"],
        source_urls=["https://www.incredibleindia.org/", "https://www.tourism.rajasthan.gov.in/"],
        itinerary=days(
            ("Arrive in Jaipur", "Transfer and an evening walk in the old city."),
            ("Jaipur forts", "Amber Fort and the City Palace area."),
            ("Jaipur to Jodhpur", "Travel west and see the blue old city from Mehrangarh."),
            ("Jodhpur", "Fort museum and market streets."),
            ("Jodhpur to Udaipur", "Travel south to the lake city."),
            ("Udaipur", "City Palace and a lake boat if operating."),
            ("Udaipur at leisure", "Craft workshops or a slower palace day."),
            ("Depart Udaipur", "Airport transfer."),
        ),
    ),
    package(
        slug="kashmir-gulmarg-draft",
        country="india",
        title="Kashmir valley and Gulmarg",
        style="mountains",
        overview=(
            "A mountain draft for Srinagar and Gulmarg. Seasonal road and gondola conditions need "
            "editor confirmation, and no winter dates are promised."
        ),
        photos=["india"],
        categories=["india"],
        source_urls=["https://www.incredibleindia.org/", "https://www.jktourism.jk.gov.in/"],
        itinerary=days(
            ("Arrive in Srinagar", "Airport transfer and a Dal Lake evening if boats are running."),
            ("Srinagar gardens", "Mughal gardens and old city walks."),
            ("Gulmarg", "Day trip to the meadow and gondola if operating."),
            ("Pahalgam or rest", "Valley day or a slower Srinagar morning."),
            ("Depart Srinagar", "Airport transfer."),
        ),
    ),
    package(
        slug="mumbai-coast-draft",
        country="india",
        city="mumbai",
        title="Mumbai harbour and old quarters",
        style="city",
        overview=(
            "A short west-coast draft covering the harbourfront, colonial-era streets and a slower "
            "market morning. It does not claim hotel availability or current event dates."
        ),
        photos=["india"],
        categories=["india"],
        source_urls=["https://www.incredibleindia.org/", "https://whc.unesco.org/en/list/945/"],
        itinerary=days(
            ("Arrive in Mumbai", "Airport transfer and rest after the flight."),
            ("Harbour and Fort", "Gateway of India area and the Fort precinct streets."),
            ("Markets and neighbourhoods", "Crawford Market or a chosen museum, then a free evening."),
            ("Depart Mumbai", "Checkout and airport transfer."),
        ),
    ),
    package(
        slug="goa-coast-draft",
        country="india",
        city="goa",
        title="Goa coast and old quarter",
        style="beach",
        overview="A short coastal draft covering north or south Goa beaches and the churches of Old Goa.",
        photos=["india"],
        categories=["india"],
        source_urls=["https://www.incredibleindia.org/", "https://www.goatourism.gov.in/"],
        itinerary=days(
            ("Arrive in Goa", "Airport transfer to the chosen beach belt."),
            ("Beach day", "A full day on the sand with time for a coastal village."),
            ("Old Goa", "Basilica of Bom Jesus and Se Cathedral, then Panaji streets."),
            ("Inland spice farm or rest", "Optional plantation visit, otherwise a free day."),
            ("Depart Goa", "Checkout and airport transfer."),
        ),
    ),
    package(
        slug="bali-highlands-coast-draft",
        country="indonesia",
        city="bali",
        title="Bali highlands and coast",
        style="culture",
        overview=(
            "A complete six-day draft from Ubud through the lake temples to Sanur. This is original "
            "copy for review, not the labelled sample itinerary."
        ),
        photos=["bali", "temple"],
        categories=["international"],
        source_urls=["https://www.indonesia.travel/", "https://whc.unesco.org/en/list/1194/"],
        itinerary=days(
            (
                "Arrive and settle in Ubud",
                "Airport transfer and an easy evening near the rice fields.",
            ),
            ("Ubud temples and terraces", "Tirta Empul or a nearby water temple and Tegallalang."),
            ("Highlands and lakes", "Ulun Danu Beratan and Bedugul viewpoints."),
            ("Travel to the coast", "Transfer to Sanur or a south-coast base."),
            ("Coast day", "Beach time and a sunset walk."),
            ("Depart Bali", "Airport transfer."),
        ),
    ),
    package(
        slug="thailand-bangkok-phuket-draft",
        country="thailand",
        city="bangkok",
        title="Bangkok temples and Phuket coast",
        style="beach",
        overview="A two-centre draft: Bangkok temples and river life, then a Phuket beach stay.",
        photos=["thailand"],
        categories=["international"],
        source_urls=[
            "https://www.tourismthailand.org/",
            "https://www.tourismthailand.org/Destinations",
        ],
        itinerary=days(
            ("Arrive in Bangkok", "Airport transfer and rest."),
            ("Bangkok temples", "Grand Palace area and Wat Pho, with river transport if running."),
            ("Fly to Phuket", "Domestic connection and hotel check-in."),
            ("Phuket beaches", "West-coast beach day."),
            ("Island boat trip", "Phang Nga or nearby islands if sea conditions allow."),
            ("Free day", "Old Phuket Town or rest."),
            ("Depart Phuket", "Airport transfer."),
        ),
    ),
    package(
        slug="turkiye-istanbul-cappadocia-draft",
        country="turkiye",
        city="istanbul",
        title="Istanbul and Cappadocia",
        style="culture",
        overview="Istanbul's historic peninsula, then Cappadocia valleys. Balloon flights are optional and weather-dependent.",
        photos=["turkiye", "cappadocia"],
        categories=["international"],
        source_urls=["https://www.goturkiye.com/", "https://whc.unesco.org/en/list/357/"],
        itinerary=days(
            ("Arrive in Istanbul", "Transfer and Bosphorus evening if time allows."),
            ("Sultanahmet", "Hagia Sophia, Blue Mosque exterior and the Hippodrome."),
            ("Bazaars and ferries", "Grand Bazaar and a short ferry crossing."),
            ("Fly to Cappadocia", "Domestic flight and cave-hotel check-in."),
            ("Valleys", "Goreme open-air museum and valley walks."),
            ("Optional dawn balloon", "Weather-dependent flight or a slower viewpoint morning."),
            ("Depart", "Transfer to Kayseri or Nevsehir airport."),
        ),
    ),
    package(
        slug="mauritius-lagoon-draft",
        country="mauritius",
        city="port-louis",
        title="Mauritius lagoon week",
        style="beach",
        overview="Port Louis, a lagoon base and a south-coast day. Resort names stay out until contracting is confirmed.",
        photos=["mauritius"],
        categories=["international"],
        source_urls=["https://www.mymauritius.travel/", "https://www.tourism-mauritius.mu/"],
        itinerary=days(
            ("Arrive in Mauritius", "Airport transfer to the coast."),
            ("Lagoon day", "Swim or boat inside the reef if conditions allow."),
            ("Port Louis", "Central market and waterfront."),
            ("South coast", "Chamarel or nearby viewpoints, subject to road conditions."),
            ("Free day", "Rest or water sports arranged locally."),
            ("Depart", "Airport transfer."),
        ),
    ),
    package(
        slug="paris-switzerland-draft",
        country="france",
        city="paris",
        title="Paris and a Swiss lake day",
        style="city",
        overview="Paris museums and neighbourhoods, then a rail day toward Switzerland. Cross-border tickets need editor confirmation.",
        photos=["france", "switzerland"],
        categories=["international"],
        source_urls=["https://www.france.fr/en", "https://www.myswitzerland.com/"],
        itinerary=days(
            ("Arrive in Paris", "Transfer and an evening along the Seine."),
            ("Central Paris", "Ile de la Cite and a museum of the editor's choice."),
            ("Neighbourhoods", "Montmartre or the Marais, with time for markets."),
            ("Rail to Switzerland", "Day train toward a lake city such as Geneva or Lausanne."),
            ("Lake and old town", "Lakeside walk and return or overnight as later confirmed."),
            ("Depart", "Airport transfer from the final city."),
        ),
    ),
    package(
        slug="singapore-malaysia-draft",
        country="singapore",
        city="singapore",
        title="Singapore and Kuala Lumpur",
        style="city",
        overview="Singapore neighbourhoods, then a short hop to Kuala Lumpur. Cross-border timing is indicative.",
        photos=["singapore", "malaysia"],
        categories=["international"],
        source_urls=["https://www.visitsingapore.com/", "https://www.malaysia.travel/"],
        itinerary=days(
            ("Arrive in Singapore", "Transfer and Marina Bay evening."),
            ("Singapore neighbourhoods", "Civic District, Kampong Gelam or Chinatown."),
            ("Gardens or coast", "Gardens by the Bay or a southern islands trip if operating."),
            ("Travel to Kuala Lumpur", "Flight or rail, then hotel check-in."),
            ("Kuala Lumpur", "Batu Caves or city towers and markets."),
            ("Depart Kuala Lumpur", "Airport transfer."),
        ),
    ),
    package(
        slug="new-york-city-draft",
        country="united-states",
        city="new-york",
        title="New York neighbourhoods",
        style="city",
        overview="A city draft covering Manhattan neighbourhoods, a museum day and a harbour viewpoint.",
        photos=["united-states"],
        categories=["international"],
        source_urls=["https://www.iloveny.com/", "https://www.nycgo.com/"],
        itinerary=days(
            ("Arrive in New York", "Airport transfer and rest."),
            ("Lower Manhattan", "Harbour views and the financial district streets."),
            ("Midtown and parks", "Central Park and a chosen museum."),
            ("Brooklyn or downtown", "Brooklyn Bridge walk or downtown neighbourhoods."),
            ("Depart", "Airport transfer."),
        ),
    ),
    package(
        slug="holy-land-pilgrimage-draft",
        country="israel",
        title="Holy Land pilgrimage circuit",
        style="culture",
        overview=(
            "A longer pilgrimage draft linking Jerusalem, Bethlehem-area visits if permitted, Nazareth "
            "and the Galilee. It does not state that departures are currently operating."
        ),
        photos=["israel-jerusalem", "israel-nazareth"],
        categories=["pilgrimage", "israel"],
        source_urls=[
            "https://www.gov.il/en/departments/ministry_of_tourism",
            "https://whc.unesco.org/en/list/148/",
            "https://whc.unesco.org/en/list/1433/",
        ],
        itinerary=days(
            ("Arrive in Jerusalem", "Transfer and orientation near the Old City."),
            (
                "Christian holy sites",
                "Church of the Holy Sepulchre and nearby stations, with queue time.",
            ),
            ("Mount of Olives and Gethsemane", "Viewpoints and garden visits."),
            (
                "Bethlehem day",
                "Only if the editor confirms current access; otherwise a Jerusalem museum day.",
            ),
            ("Travel north", "Transfer toward Nazareth."),
            ("Nazareth", "Basilica of the Annunciation and nearby sites."),
            ("Galilee", "Capernaum and the lakeshore."),
            ("Return and depart", "Transfer to the airport."),
        ),
    ),
    package(
        slug="jordan-petra-draft",
        country="jordan",
        city="amman",
        title="Amman and Petra",
        style="culture",
        overview="A Jordan draft for pilgrimage and heritage travellers: Amman, Madaba or Mount Nebo, then Petra.",
        photos=["jordan"],
        categories=["pilgrimage", "international"],
        source_urls=[
            "https://international.visitjordan.com/",
            "https://whc.unesco.org/en/list/326/",
        ],
        itinerary=days(
            ("Arrive in Amman", "Transfer and rest."),
            ("Amman citadel", "Citadel, Roman theatre and downtown markets."),
            ("Madaba and Mount Nebo", "Mosaic map and the memorial church if open."),
            ("Travel to Petra", "Desert highway south to Wadi Musa."),
            ("Petra", "Siq, Treasury and the royal tombs."),
            ("Optional Petra second day", "Monastery climb or a slower museum morning."),
            ("Return toward Amman", "Road north and overnight."),
            ("Depart Amman", "Airport transfer."),
        ),
    ),
]


def main() -> None:
    OUT.write_text(
        json.dumps({"source": "research", "photos": PHOTOS, "packages": PACKAGES}, indent=2) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
