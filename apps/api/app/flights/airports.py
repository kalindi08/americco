"""Small, local reference set for the flight preview, not an inventory feed."""

from typing import Annotated
from unicodedata import combining, normalize

from pydantic import BaseModel, ConfigDict, Field

Iata = Annotated[str, Field(pattern=r"^[A-Z]{3}$")]


class Airport(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")
    code: Iata
    city: str
    name: str
    state: str | None
    country: str
    timezone: str


_INDIA = "Asia/Kolkata"
AIRPORTS = {
    code: Airport(code=code, city=city, name=name, state=state, country=country, timezone=zone)
    for code, city, name, state, country, zone in (
        ("AMD", "Ahmedabad", "Sardar Vallabhbhai Patel International", "Gujarat", "India", _INDIA),
        ("ATQ", "Amritsar", "Sri Guru Ram Dass Jee International", "Punjab", "India", _INDIA),
        ("BBI", "Bhubaneswar", "Biju Patnaik International", "Odisha", "India", _INDIA),
        ("BHO", "Bhopal", "Raja Bhoj", "Madhya Pradesh", "India", _INDIA),
        ("BLR", "Bengaluru", "Kempegowda International", "Karnataka", "India", _INDIA),
        (
            "BOM",
            "Mumbai",
            "Chhatrapati Shivaji Maharaj International",
            "Maharashtra",
            "India",
            _INDIA,
        ),
        ("CCJ", "Kozhikode", "Calicut International", "Kerala", "India", _INDIA),
        (
            "CCU",
            "Kolkata",
            "Netaji Subhas Chandra Bose International",
            "West Bengal",
            "India",
            _INDIA,
        ),
        ("CJB", "Coimbatore", "Coimbatore International", "Tamil Nadu", "India", _INDIA),
        ("COK", "Kochi", "Cochin International", "Kerala", "India", _INDIA),
        ("DED", "Dehradun", "Jolly Grant", "Uttarakhand", "India", _INDIA),
        ("DEL", "New Delhi", "Indira Gandhi International", "Delhi", "India", _INDIA),
        ("GAU", "Guwahati", "Lokpriya Gopinath Bordoloi International", "Assam", "India", _INDIA),
        ("GOI", "Goa", "Dabolim", "Goa", "India", _INDIA),
        ("GOX", "Goa", "Manohar International", "Goa", "India", _INDIA),
        ("HYD", "Hyderabad", "Rajiv Gandhi International", "Telangana", "India", _INDIA),
        ("IDR", "Indore", "Devi Ahilya Bai Holkar", "Madhya Pradesh", "India", _INDIA),
        ("IXB", "Bagdogra", "Bagdogra Airport", "West Bengal", "India", _INDIA),
        ("IXC", "Chandigarh", "Shaheed Bhagat Singh International", "Chandigarh", "India", _INDIA),
        ("IXE", "Mangaluru", "Mangaluru International", "Karnataka", "India", _INDIA),
        ("IXL", "Leh", "Kushok Bakula Rimpochee", "Ladakh", "India", _INDIA),
        ("IXM", "Madurai", "Madurai Airport", "Tamil Nadu", "India", _INDIA),
        ("IXR", "Ranchi", "Birsa Munda", "Jharkhand", "India", _INDIA),
        (
            "IXZ",
            "Port Blair",
            "Veer Savarkar International",
            "Andaman and Nicobar Islands",
            "India",
            _INDIA,
        ),
        ("JAI", "Jaipur", "Jaipur International", "Rajasthan", "India", _INDIA),
        ("JDH", "Jodhpur", "Jodhpur Airport", "Rajasthan", "India", _INDIA),
        (
            "LKO",
            "Lucknow",
            "Chaudhary Charan Singh International",
            "Uttar Pradesh",
            "India",
            _INDIA,
        ),
        ("MAA", "Chennai", "Chennai International", "Tamil Nadu", "India", _INDIA),
        ("NAG", "Nagpur", "Dr. Babasaheb Ambedkar International", "Maharashtra", "India", _INDIA),
        ("PAT", "Patna", "Jay Prakash Narayan International", "Bihar", "India", _INDIA),
        ("PNQ", "Pune", "Pune Airport", "Maharashtra", "India", _INDIA),
        ("RPR", "Raipur", "Swami Vivekananda", "Chhattisgarh", "India", _INDIA),
        ("SXR", "Srinagar", "Sheikh ul-Alam International", "Jammu and Kashmir", "India", _INDIA),
        (
            "TRV",
            "Thiruvananthapuram",
            "Thiruvananthapuram International",
            "Kerala",
            "India",
            _INDIA,
        ),
        ("UDR", "Udaipur", "Maharana Pratap", "Rajasthan", "India", _INDIA),
        ("VNS", "Varanasi", "Lal Bahadur Shastri International", "Uttar Pradesh", "India", _INDIA),
        ("VTZ", "Visakhapatnam", "Visakhapatnam International", "Andhra Pradesh", "India", _INDIA),
        ("AMS", "Amsterdam", "Schiphol", "North Holland", "Netherlands", "Europe/Amsterdam"),
        (
            "AUH",
            "Abu Dhabi",
            "Zayed International",
            "Abu Dhabi",
            "United Arab Emirates",
            "Asia/Dubai",
        ),
        ("BKK", "Bangkok", "Suvarnabhumi", None, "Thailand", "Asia/Bangkok"),
        ("CDG", "Paris", "Charles de Gaulle", "Île-de-France", "France", "Europe/Paris"),
        ("CGK", "Jakarta", "Soekarno–Hatta International", None, "Indonesia", "Asia/Jakarta"),
        (
            "CMB",
            "Colombo",
            "Bandaranaike International",
            "Western Province",
            "Sri Lanka",
            "Asia/Colombo",
        ),
        ("DOH", "Doha", "Hamad International", None, "Qatar", "Asia/Qatar"),
        ("DPS", "Bali", "I Gusti Ngurah Rai International", "Bali", "Indonesia", "Asia/Makassar"),
        ("DXB", "Dubai", "Dubai International", "Dubai", "United Arab Emirates", "Asia/Dubai"),
        ("FRA", "Frankfurt", "Frankfurt Airport", "Hesse", "Germany", "Europe/Berlin"),
        ("GVA", "Geneva", "Geneva Airport", "Geneva", "Switzerland", "Europe/Zurich"),
        ("HAN", "Hanoi", "Noi Bai International", None, "Vietnam", "Asia/Ho_Chi_Minh"),
        ("HKG", "Hong Kong", "Hong Kong International", None, "Hong Kong", "Asia/Hong_Kong"),
        ("HKT", "Phuket", "Phuket International", "Phuket", "Thailand", "Asia/Bangkok"),
        ("IST", "Istanbul", "Istanbul Airport", None, "Türkiye", "Europe/Istanbul"),
        (
            "JFK",
            "New York",
            "John F. Kennedy International",
            "New York",
            "United States",
            "America/New_York",
        ),
        ("KBV", "Krabi", "Krabi International", "Krabi", "Thailand", "Asia/Bangkok"),
        ("KTM", "Kathmandu", "Tribhuvan International", "Bagmati", "Nepal", "Asia/Kathmandu"),
        (
            "KUL",
            "Kuala Lumpur",
            "Kuala Lumpur International",
            "Selangor",
            "Malaysia",
            "Asia/Kuala_Lumpur",
        ),
        ("LHR", "London", "Heathrow", "England", "United Kingdom", "Europe/London"),
        ("MCT", "Muscat", "Muscat International", None, "Oman", "Asia/Muscat"),
        ("MEL", "Melbourne", "Melbourne Airport", "Victoria", "Australia", "Australia/Melbourne"),
        ("MLE", "Malé", "Velana International", None, "Maldives", "Indian/Maldives"),
        ("NAV", "Cappadocia", "Nevşehir Kapadokya", "Nevşehir", "Türkiye", "Europe/Istanbul"),
        ("NRT", "Tokyo", "Narita International", "Chiba", "Japan", "Asia/Tokyo"),
        (
            "SFO",
            "San Francisco",
            "San Francisco International",
            "California",
            "United States",
            "America/Los_Angeles",
        ),
        (
            "SGN",
            "Ho Chi Minh City",
            "Tan Son Nhat International",
            None,
            "Vietnam",
            "Asia/Ho_Chi_Minh",
        ),
        ("SIN", "Singapore", "Changi", None, "Singapore", "Asia/Singapore"),
        (
            "SYD",
            "Sydney",
            "Sydney Kingsford Smith",
            "New South Wales",
            "Australia",
            "Australia/Sydney",
        ),
        ("YYZ", "Toronto", "Toronto Pearson International", "Ontario", "Canada", "America/Toronto"),
        ("ZRH", "Zurich", "Zurich Airport", "Zurich", "Switzerland", "Europe/Zurich"),
    )
}

# Everyday names people type for a country or city.
# Keep in step with apps/web/features/search/suggest.ts.
ALIASES = {
    "america": "united states",
    "bangalore": "bengaluru",
    "banaras": "varanasi",
    "bombay": "mumbai",
    "britain": "united kingdom",
    "calcutta": "kolkata",
    "calicut": "kozhikode",
    "cochin": "kochi",
    "madras": "chennai",
    "mangalore": "mangaluru",
    "trivandrum": "thiruvananthapuram",
    "turkey": "turkiye",
    "uae": "united arab emirates",
    "uk": "united kingdom",
    "us": "united states",
    "usa": "united states",
}


class AirportQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    q: str = Field(default="", max_length=64, pattern=r"^[\p{L}\p{M} .'-]*$")
    offset: int = Field(default=0, ge=0, le=1000)
    limit: int = Field(default=20, ge=1, le=100)


class AirportPage(BaseModel):
    items: list[Airport]
    total: int
    offset: int


def _fold(value: str) -> str:
    return "".join(c for c in normalize("NFD", value.strip().casefold()) if not combining(c))


def _rank(item: Airport, terms: set[str]) -> tuple[int, bool, str, str] | None:
    code, city, name, state, country = (
        _fold(text) for text in (item.code, item.city, item.name, item.state or "", item.country)
    )
    if code in terms:
        score = 0
    elif any(city.startswith(term) for term in terms):
        score = 1
    elif terms & {state, country}:
        score = 2
    elif any(term in text for term in terms for text in (city, name, state, country)):
        score = 3
    else:
        return None
    return score, country != "india", city, code


def lookup(query: AirportQuery) -> AirportPage:
    term = _fold(query.q)
    terms = {term, ALIASES.get(term, term)}
    ranks = {item.code: _rank(item, terms) for item in AIRPORTS.values()}
    matches = sorted(
        (item for item in AIRPORTS.values() if ranks[item.code] is not None),
        key=lambda item: ranks[item.code] or (0, False, "", ""),
    )
    start = query.offset
    return AirportPage(items=matches[start : start + query.limit], total=len(matches), offset=start)
