import "server-only";
import { photoAlt, type Photograph } from "../home/photography";
import type { ItineraryDay, PackageSummary, PackageDetail } from "./model";

// Transcribed from Americco's three group brochures. Keep the day-by-day
// programme authoritative when the cover highlights are less specific.
type Day = Omit<ItineraryDay, "day" | "photo"> & { photo: Photograph | null };
type Tour = {
  slug: string;
  title: string;
  overview: string;
  stops: string[];
  photos: Photograph[];
  days: Day[];
  adultINR: number;
  childINR: number;
  groupSize?: number;
  highlights: string[];
  programme: string[];
  inclusions?: string[];
};
const arrival: Day = {
  title: "Arrival in Amman",
  location: "Amman, Jordan",
  photo: "jordan-view-4",
  description:
    "Arrive in the afternoon and transfer to the Grand Millennium Hotel Amman for check-in and dinner.",
  accommodation: "Grand Millennium Hotel Amman",
  meals: "Dinner",
};
const flightHome: Day = {
  title: "Departure from Cairo",
  location: "Cairo, Egypt",
  description:
    "After breakfast, enjoy a little free time before check-out and the airport transfer for your flight home.",
  meals: "Breakfast",
  photo: null,
};
const fullBoard = "Breakfast, lunch and dinner";
const jerusalemHotel = "Dan Panorama Jerusalem Hotel";
const galileeHotel = "Caesar Premier Tiberias Hotel";
const cairoHotel = "Steigenberger Hotel El Tahrir Cairo";

const ziyarat: Tour = {
  programme: [
    "Prayers at Al-Aqsa",
    "Petra and Mount Nebo",
    "Ibrahimi Mosque in Hebron",
    "Islamic Cairo",
  ],
  slug: "baitul-muqaddas-ziyarat",
  title: "Baitul Muqaddas Ziyarat Tour",
  adultINR: 155350,
  childINR: 125350,
  groupSize: 48,
  overview:
    "Travel from Amman to Cairo on a ten-day ziyarat. Three nights in Jerusalem allow time for prayers at Al-Aqsa and visits to Hebron and Bethlehem. The journey continues through Sinai to the mosques and markets of Cairo.",
  stops: [
    "Amman",
    "Petra",
    "Jerusalem",
    "Cairo",
    "Dead Sea",
    "Mount Nebo",
    "Jericho",
    "Hebron",
    "Bethlehem",
    "Taba",
    "Mount Sinai",
    "Al-Aqsa",
  ],
  highlights: [
    "Prophet Shoaib’s Shrine and the Dead Sea",
    "Prayers at Al-Aqsa and time for ibadat",
    "Ibrahimi Mosque in Hebron and the Citadel of Salah al-Din in Cairo",
  ],
  photos: [
    "americco-jerusalem",
    "jordan-view-2",
    "israel-dead-sea",
    "israel-view-3",
  ],
  inclusions: [
    "Return economy flights",
    "3 or 4-star hotels",
    "Halal-certified meals",
    "Air-conditioned coaches",
    "Flights from Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Kochi or Bengaluru",
    "Twin or triple sharing, subject to availability",
    "Daily breakfast, lunch and dinner",
    "Tourist visas for Jordan, Israel and Egypt",
    "Religious and historical guides, sightseeing transfers and paid site entry",
    "Border assistance, crossing taxes, other taxes and 5% GST",
  ],
  days: [
    arrival,
    {
      title: "Prophet Shoaib’s Shrine and the Dead Sea",
      location: "Amman and the Dead Sea",
      photo: "israel-dead-sea",
      description:
        "Visit the shrine of Prophet Shoaib (AS) after breakfast. Spend time by the Dead Sea before a panoramic tour of Amman and dinner.",
      accommodation: "Amman",
    },
    {
      title: "Petra and Mount Nebo",
      location: "Jordan",
      photo: "jordan-view-2",
      description:
        "Explore Petra’s rock-cut monuments, then stop at Mount Nebo, associated with Prophet Musa (AS). Return to Amman for dinner.",
      accommodation: "Amman",
    },
    {
      title: "Jericho and evening prayers at Al-Aqsa",
      location: "Jericho and Jerusalem",
      photo: "americco-jerusalem",
      description:
        "After an early breakfast, check out and cross the border with assistance. Visit Jericho and continue to Jerusalem. The programme includes Maghrib and Isha prayers at Al-Aqsa Mosque, followed by dinner.",
      accommodation: "Jerusalem",
    },
    {
      title: "A day at Al-Aqsa",
      location: "Jerusalem",
      photo: "israel-view-3",
      description:
        "Begin with Fajr at Al-Aqsa. Visit the Dome of the Rock, Masjid Al-Buraq and nearby Islamic landmarks. The remainder of the day allows time for ibadat before dinner.",
      accommodation: "Jerusalem",
    },
    {
      title: "Hebron and Bethlehem",
      location: "Hebron and Bethlehem",
      photo: null,
      description:
        "Visit Ibrahimi Mosque in Hebron, associated with Prophets Ibrahim, Ishaq and Yaqub (AS). Continue to Bethlehem, the birthplace of Prophet Isa (AS), and return to Jerusalem for dinner.",
      accommodation: "Jerusalem",
    },
    {
      title: "Cross into Egypt at Taba",
      location: "Taba, Sinai",
      photo: null,
      description:
        "Leave Jerusalem after early breakfast and check-out. Travel to the Taba crossing and continue into Sinai for dinner and the night.",
      accommodation: "Taba",
    },
    {
      title: "St Catherine’s Monastery and Cairo",
      location: "Sinai to Cairo",
      photo: null,
      description:
        "Visit St Catherine’s Monastery before driving to Cairo for hotel check-in and dinner.",
      optional_activities: ["Early morning ascent of Mount Sinai"],
      accommodation: "Cairo",
    },
    {
      title: "Islamic heritage of Cairo",
      location: "Cairo",
      photo: null,
      description:
        "Visit Al-Azhar Mosque, the Mosque of Amr ibn al-As and the Citadel of Salah al-Din. Browse Khan el-Khalili Bazaar before dinner.",
      optional_activities: ["Evening Nile cruise"],
      accommodation: "Cairo",
    },
    {
      ...flightHome,
      description:
        "After breakfast and check-out, transfer to Cairo International Airport for your return flight.",
    },
  ],
};

const holyLand: Tour = {
  programme: [
    "Bethlehem and Mount Zion",
    "Via Dolorosa in Jerusalem",
    "Sea of Galilee boat ride",
    "Giza and the Nile",
  ],
  slug: "holy-land-pilgrimage",
  title: "Holy Land Pilgrimage Tour",
  adultINR: 155350,
  childINR: 125350,
  overview:
    "From Madaba’s mosaic map to the lanes of Jerusalem, this ten-day pilgrimage follows the Christian sites of Bethlehem, Nazareth and Galilee. Cross Sinai to finish in Cairo with a day at Giza and on the Nile.",
  stops: [
    "Amman",
    "Jerusalem",
    "Tiberias",
    "Cairo",
    "Madaba",
    "Mount Nebo",
    "Dead Sea",
    "Bethlehem",
    "Nazareth",
    "Cana",
    "Sea of Galilee",
    "Capernaum",
    "Mount Tabor",
    "Jericho",
    "Jordan River",
    "Mount Sinai",
    "Giza",
  ],
  photos: [
    "americco-giza",
    "israel-view-5",
    "israel-nazareth",
    "israel-tiberias",
  ],
  highlights: [
    "Walk the Via Dolorosa to the Church of the Holy Sepulchre",
    "Boat ride on the Sea of Galilee and a visit to Capernaum",
    "Pyramids of Giza, the Great Sphinx and a Nile boat ride",
  ],
  days: [
    arrival,
    {
      title: "Madaba, Mount Nebo and the Dead Sea",
      location: "Amman to Jerusalem",
      photo: "israel-dead-sea",
      description:
        "See the mosaic map at St George’s Church in Madaba and take in the view from Mount Nebo. Lunch at Tandoori Oven in Amman precedes a stop to float in the Dead Sea. Cross the border and continue to Jerusalem.",
      meals: fullBoard,
      accommodation: jerusalemHotel,
    },
    {
      title: "Mount of Olives and the Way of the Cross",
      location: "Jerusalem",
      photo: "israel-view-5",
      description:
        "Visit the Mount of Olives and the Garden of Gethsemane. After lunch at Tandoori Station, walk the Via Dolorosa to Golgotha and visit the Church of the Holy Sepulchre.",
      meals: fullBoard,
      accommodation: jerusalemHotel,
    },
    {
      title: "Bethlehem and Mount Zion",
      location: "Bethlehem and Jerusalem",
      photo: null,
      description:
        "Visit the Church of the Nativity and pause for lunch at Peace Center Restaurant in Bethlehem. Return via Mount Zion and the Tomb of King David.",
      meals: fullBoard,
      accommodation: jerusalemHotel,
    },
    {
      title: "Nazareth and Cana",
      location: "Jerusalem to Tiberias",
      photo: "israel-nazareth",
      description:
        "Visit the Basilica of the Annunciation and St Joseph’s Workshop in Nazareth. After lunch at Alreda, stop in Cana and continue to Tiberias.",
      meals: fullBoard,
      accommodation: galileeHotel,
    },
    {
      title: "Sea of Galilee, Capernaum and Mount Tabor",
      location: "Galilee",
      photo: "israel-tiberias",
      description:
        "Take a morning boat ride and visit Capernaum. After lunch at Pagoda Restaurant in Tiberias, visit the Mount of Beatitudes and Mount Tabor.",
      meals: fullBoard,
      accommodation: galileeHotel,
    },
    {
      title: "Jericho and the Jordan River",
      location: "Tiberias to Sinai",
      photo: null,
      description:
        "Visit Jericho, stop for lunch at Jericho Wadi Qelt Restaurant and continue to the baptismal site on the Jordan River. Cross into Egypt and travel to Sinai.",
      meals: fullBoard,
      accommodation: "Morgenland Hotel St Catherine",
    },
    {
      title: "St Catherine’s Monastery and Cairo",
      location: "Sinai to Cairo",
      photo: null,
      description:
        "Visit St Catherine’s Monastery after breakfast. Drive to Cairo for lunch at Indira Indian Restaurant, a church visit and hotel check-in.",
      optional_activities: [
        "Sunrise climb on Mount Sinai, scheduled for 4–7 am",
      ],
      meals: fullBoard,
      accommodation: cairoHotel,
    },
    {
      title: "Giza, the Egyptian Museum and the Nile",
      location: "Giza and Cairo",
      photo: "americco-giza",
      description:
        "See the pyramids and the Sphinx at Giza. After lunch at Maharaja Restaurant, visit the Egyptian Museum and take a Nile boat ride. Enjoy some free time before dinner.",
      meals: fullBoard,
      accommodation: cairoHotel,
    },
    flightHome,
  ],
};

const petra: Tour = {
  programme: [
    "Petra and the Treasury",
    "Stations of the Cross",
    "Sharm El Sheikh",
    "Nile dinner cruise",
  ],
  slug: "holy-land-with-petra",
  title: "Holy Land Pilgrimage with Petra",
  adultINR: 165350,
  childINR: 135350,
  overview:
    "Walk through Petra’s Siq to the Treasury before continuing to Nazareth and the Sea of Galilee. This eleven-day pilgrimage includes Jerusalem, Bethlehem and the Dead Sea, then crosses Sinai to Sharm El Sheikh and Cairo.",
  stops: [
    "Amman",
    "Petra",
    "Jerusalem",
    "Cairo",
    "Madaba",
    "Mount Nebo",
    "Nazareth",
    "Cana",
    "Mount Tabor",
    "Sea of Galilee",
    "Capernaum",
    "Jericho",
    "Bethlehem",
    "Dead Sea",
    "Bethany",
    "Taba",
    "Sinai",
    "Sharm El Sheikh",
    "Giza",
  ],
  highlights: [
    "Petra’s Treasury, Street of Facades and the view over Wadi Musa",
    "Galilee by boat and the Stations of the Cross in Jerusalem",
    "An overnight stop in Sharm El Sheikh and a Nile dinner cruise",
  ],
  photos: ["americco-petra", "israel-view-2", "israel-view-4", "egypt-view-1"],
  days: [
    arrival,
    {
      title: "Through the Siq to Petra",
      location: "Petra, Jordan",
      photo: "americco-petra",
      description:
        "Set out early for the 230 km drive to Petra. Walk the 1.2 km Siq to the Treasury, then follow the Street of Facades towards the High Place of Sacrifice overlooking Wadi Musa.",
      optional_activities: ["Climb the additional 800 steps to the Monastery"],
      meals: "Breakfast",
    },
    {
      title: "Madaba, Mount Nebo, Nazareth and Cana",
      location: "Jordan to Galilee",
      photo: "israel-nazareth",
      description:
        "Travel along the King’s Highway via Madaba and Mount Nebo. Cross at Sheikh Hussein Bridge and continue to the Basilica of the Annunciation and Joseph’s Workshop in Nazareth. Stop in Cana before dinner.",
      meals: "Breakfast and dinner",
    },
    {
      title: "Galilee by boat, Jericho and Bethlehem",
      location: "Galilee to Bethlehem",
      photo: "israel-tiberias",
      description:
        "Visit Mount Tabor, Capernaum and Tabgha. See the Church of the Multiplication and the Church of the Beatitudes, then take a Galilean fishing boat ride.",
      activities: [
        "Visit St Peter’s house, the Church of the Primacy of St Peter and Mensa Christi.",
        "Stop at Yardenit on the Jordan River, then see the Mount of Temptation and the sycamore tree in Jericho.",
      ],
      meals: "Breakfast and dinner",
      accommodation: "Bethlehem",
    },
    {
      title: "Jerusalem’s Old City, the Dead Sea and Bethany",
      location: "Jerusalem and the Dead Sea",
      photo: "israel-view-4",
      description:
        "Start at the Pools of Bethesda. Follow the 14 Stations of the Cross along the Via Dolorosa to Golgotha and the Church of the Holy Sepulchre.",
      activities: [
        "See Pilate’s Judgment Hall, the Chapel of the Flagellation, the Ecce Homo Arch and the Convent of the Sisters of Zion.",
        "Visit the Cenacle, King David’s Tomb and the Western Wall. Continue to Ein Karem and the Church of the Visitation.",
        "Stop at a private beach on the Dead Sea and visit Lazarus’s Tomb in Bethany.",
      ],
      meals: "Breakfast and dinner",
    },
    {
      title: "Mount of Olives, Gethsemane and Bethlehem",
      location: "Jerusalem and Bethlehem",
      photo: "israel-view-2",
      description:
        "Look out over Jerusalem from the Mount of Olives. Visit Pater Noster and the Ascension site before walking the Palm Sunday road to Dominus Flevit and Gethsemane.",
      activities: [
        "Visit the Basilica of the Agony, Mary’s Tomb, St Peter in Gallicantu and the traditional house of Caiaphas.",
        "In Bethlehem, visit Shepherds’ Field, the Church of the Nativity, Manger Square, the Crusader cloister, St Jerome’s Grotto and the Milk Grotto.",
      ],
      meals: "Breakfast and dinner",
    },
    {
      title: "Taba and the Sinai Mountains",
      location: "Taba, Egypt",
      photo: null,
      description:
        "Check out after breakfast and head to Taba. Complete border formalities and continue past the Sinai Mountains to the hotel.",
      meals: "Breakfast and dinner",
      accommodation: "Taba",
    },
    {
      title: "St Catherine’s Monastery and Sharm El Sheikh",
      location: "Sinai",
      photo: null,
      description:
        "Visit St Catherine’s Monastery at the foot of Mount Sinai, then continue to Sharm El Sheikh for the night.",
      meals: "Breakfast",
      accommodation: "Sharm El Sheikh",
    },
    {
      title: "Old Cairo and a Nile dinner cruise",
      location: "Sharm El Sheikh to Cairo",
      photo: null,
      description:
        "Cross the Suez Canal on the journey to Cairo. Visit the old churches in the afternoon, then spend the evening on a Nile cruise with dinner and a show.",
      meals: "Breakfast and dinner",
      accommodation: "Cairo",
    },
    {
      title: "Pyramids, Sphinx and Egyptian Museum",
      location: "Giza and Cairo",
      photo: "egypt-view-1",
      description:
        "Visit the pyramids and the Great Sphinx at Giza and explore the Egyptian Museum before dinner.",
      meals: "Breakfast and dinner",
      accommodation: "Cairo",
    },
    flightHome,
  ],
};

function catalogueRow(tour: Tour) {
  const {
    slug,
    title,
    stops,
    days,
    adultINR,
    childINR,
    groupSize,
    overview,
    highlights,
  } = tour;
  const photos = tour.photos.map((key) => ({ key, alt: photoAlt(key) }));
  const summary: PackageSummary = {
    slug,
    title,
    stops,
    destination: {
      name: "Jerusalem",
      country: "Israel",
      path: "/destinations/israel",
    },
    duration_days: days.length,
    style: "culture",
    photo: photos[0]!,
    photos,
    inclusions: tour.inclusions ?? [],
    price: null,
    source: "owner",
    categories: ["israel", "pilgrimage", "international"],
    interests: [
      ...tour.programme,
      ...days.map((day) => day.title),
      "pilgrimage",
      "holyland",
      "holy land",
      "Jordan",
      "Israel",
      "Palestine",
      "Egypt",
    ],
    featured: false,
    groupTour: {
      adultINR,
      childINR,
      groupSize,
      programme: tour.programme,
      countries: ["jordan", "israel", "palestine", "egypt"],
    },
  };
  const detail: Omit<PackageDetail, keyof PackageSummary> = {
    overview,
    highlights,
    itinerary: days.map((day, i) => ({ ...day, day: i + 1 })),
    exclusions: [],
    duration_nights: days.length - 1,
    start_place: "Amman",
    end_place: "Cairo",
    route: "Jordan · Israel · Palestine · Egypt",
  };
  return { summary, detail };
}

export const ownerTours = [ziyarat, holyLand, petra].map(catalogueRow);
