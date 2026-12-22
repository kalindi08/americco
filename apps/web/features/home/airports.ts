// Same reference set as apps/api/app/flights/airports.py. `place` links to a sample holiday.
type Row = readonly [
  code: string,
  city: string,
  name: string,
  state: string | null,
  country: string,
  place?: string,
];

// prettier-ignore
const rows = [
  ["AMD", "Ahmedabad", "Sardar Vallabhbhai Patel International", "Gujarat", "India"],
  ["ATQ", "Amritsar", "Sri Guru Ram Dass Jee International", "Punjab", "India"],
  ["BBI", "Bhubaneswar", "Biju Patnaik International", "Odisha", "India"],
  ["BHO", "Bhopal", "Raja Bhoj", "Madhya Pradesh", "India"],
  ["BLR", "Bengaluru", "Kempegowda International", "Karnataka", "India"],
  ["BOM", "Mumbai", "Chhatrapati Shivaji Maharaj International", "Maharashtra", "India"],
  ["CCJ", "Kozhikode", "Calicut International", "Kerala", "India"],
  ["CCU", "Kolkata", "Netaji Subhas Chandra Bose International", "West Bengal", "India"],
  ["CJB", "Coimbatore", "Coimbatore International", "Tamil Nadu", "India"],
  ["COK", "Kochi", "Cochin International", "Kerala", "India"],
  ["DED", "Dehradun", "Jolly Grant", "Uttarakhand", "India"],
  ["DEL", "New Delhi", "Indira Gandhi International", "Delhi", "India"],
  ["GAU", "Guwahati", "Lokpriya Gopinath Bordoloi International", "Assam", "India"],
  ["GOI", "Goa", "Dabolim", "Goa", "India"],
  ["GOX", "Goa", "Manohar International", "Goa", "India"],
  ["HYD", "Hyderabad", "Rajiv Gandhi International", "Telangana", "India"],
  ["IDR", "Indore", "Devi Ahilya Bai Holkar", "Madhya Pradesh", "India"],
  ["IXB", "Bagdogra", "Bagdogra Airport", "West Bengal", "India"],
  ["IXC", "Chandigarh", "Shaheed Bhagat Singh International", "Chandigarh", "India"],
  ["IXE", "Mangaluru", "Mangaluru International", "Karnataka", "India"],
  ["IXL", "Leh", "Kushok Bakula Rimpochee", "Ladakh", "India"],
  ["IXM", "Madurai", "Madurai Airport", "Tamil Nadu", "India"],
  ["IXR", "Ranchi", "Birsa Munda", "Jharkhand", "India"],
  ["IXZ", "Port Blair", "Veer Savarkar International", "Andaman and Nicobar Islands", "India"],
  ["JAI", "Jaipur", "Jaipur International", "Rajasthan", "India", "Rajasthan"],
  ["JDH", "Jodhpur", "Jodhpur Airport", "Rajasthan", "India", "Rajasthan"],
  ["LKO", "Lucknow", "Chaudhary Charan Singh International", "Uttar Pradesh", "India"],
  ["MAA", "Chennai", "Chennai International", "Tamil Nadu", "India"],
  ["NAG", "Nagpur", "Dr. Babasaheb Ambedkar International", "Maharashtra", "India"],
  ["PAT", "Patna", "Jay Prakash Narayan International", "Bihar", "India"],
  ["PNQ", "Pune", "Pune Airport", "Maharashtra", "India"],
  ["RPR", "Raipur", "Swami Vivekananda", "Chhattisgarh", "India"],
  ["SXR", "Srinagar", "Sheikh ul-Alam International", "Jammu and Kashmir", "India"],
  ["TRV", "Thiruvananthapuram", "Thiruvananthapuram International", "Kerala", "India"],
  ["UDR", "Udaipur", "Maharana Pratap", "Rajasthan", "India", "Rajasthan"],
  ["VNS", "Varanasi", "Lal Bahadur Shastri International", "Uttar Pradesh", "India"],
  ["VTZ", "Visakhapatnam", "Visakhapatnam International", "Andhra Pradesh", "India"],
  ["AMS", "Amsterdam", "Schiphol", "North Holland", "Netherlands"],
  ["AUH", "Abu Dhabi", "Zayed International", "Abu Dhabi", "United Arab Emirates"],
  ["BKK", "Bangkok", "Suvarnabhumi", null, "Thailand", "Thailand"],
  ["CDG", "Paris", "Charles de Gaulle", "Île-de-France", "France"],
  ["CGK", "Jakarta", "Soekarno–Hatta International", null, "Indonesia"],
  ["CMB", "Colombo", "Bandaranaike International", "Western Province", "Sri Lanka"],
  ["DOH", "Doha", "Hamad International", null, "Qatar"],
  ["DPS", "Bali", "I Gusti Ngurah Rai International", "Bali", "Indonesia", "Bali"],
  ["DXB", "Dubai", "Dubai International", "Dubai", "United Arab Emirates", "Dubai"],
  ["FRA", "Frankfurt", "Frankfurt Airport", "Hesse", "Germany"],
  ["GVA", "Geneva", "Geneva Airport", "Geneva", "Switzerland", "Switzerland"],
  ["HAN", "Hanoi", "Noi Bai International", null, "Vietnam"],
  ["HKG", "Hong Kong", "Hong Kong International", null, "Hong Kong"],
  ["HKT", "Phuket", "Phuket International", "Phuket", "Thailand", "Thailand"],
  ["IST", "Istanbul", "Istanbul Airport", null, "Türkiye"],
  ["JFK", "New York", "John F. Kennedy International", "New York", "United States"],
  ["KBV", "Krabi", "Krabi International", "Krabi", "Thailand", "Thailand"],
  ["KTM", "Kathmandu", "Tribhuvan International", "Bagmati", "Nepal"],
  ["KUL", "Kuala Lumpur", "Kuala Lumpur International", "Selangor", "Malaysia"],
  ["LHR", "London", "Heathrow", "England", "United Kingdom"],
  ["MCT", "Muscat", "Muscat International", null, "Oman"],
  ["MEL", "Melbourne", "Melbourne Airport", "Victoria", "Australia"],
  ["MLE", "Malé", "Velana International", null, "Maldives"],
  ["NAV", "Cappadocia", "Nevşehir Kapadokya", "Nevşehir", "Türkiye", "Cappadocia"],
  ["NRT", "Tokyo", "Narita International", "Chiba", "Japan"],
  ["SFO", "San Francisco", "San Francisco International", "California", "United States"],
  ["SGN", "Ho Chi Minh City", "Tan Son Nhat International", null, "Vietnam"],
  ["SIN", "Singapore", "Changi", null, "Singapore"],
  ["SYD", "Sydney", "Sydney Kingsford Smith", "New South Wales", "Australia"],
  ["YYZ", "Toronto", "Toronto Pearson International", "Ontario", "Canada"],
  ["ZRH", "Zurich", "Zurich Airport", "Zurich", "Switzerland", "Switzerland"],
] as const satisfies readonly Row[];

export type Code = (typeof rows)[number][0];
export type Airport = {
  code: Code;
  city: string;
  name: string;
  state: string | null;
  country: string;
  place?: string;
};

export const airports: Airport[] = rows.map(
  ([code, city, name, state, country, place]: Row) => ({
    code: code as Code,
    city,
    name,
    state,
    country,
    ...(place ? { place } : {}),
  }),
);
