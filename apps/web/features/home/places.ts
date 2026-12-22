import type { Place } from "../search/suggest";

// UX planning places for stays and bus journeys. Not hotel or bus inventory.
type Row = readonly [
  code: string,
  city: string,
  state: string | null,
  country: string,
];

// prettier-ignore
const rows: Row[] = [
  ["agra", "Agra", "Uttar Pradesh", "India"],
  ["ahmedabad", "Ahmedabad", "Gujarat", "India"],
  ["alappuzha", "Alappuzha", "Kerala", "India"],
  ["amritsar", "Amritsar", "Punjab", "India"],
  ["bengaluru", "Bengaluru", "Karnataka", "India"],
  ["bhubaneswar", "Bhubaneswar", "Odisha", "India"],
  ["chandigarh", "Chandigarh", "Chandigarh", "India"],
  ["chennai", "Chennai", "Tamil Nadu", "India"],
  ["coorg", "Coorg", "Karnataka", "India"],
  ["darjeeling", "Darjeeling", "West Bengal", "India"],
  ["dharamshala", "Dharamshala", "Himachal Pradesh", "India"],
  ["gangtok", "Gangtok", "Sikkim", "India"],
  ["goa", "Goa", "Goa", "India"],
  ["guwahati", "Guwahati", "Assam", "India"],
  ["hyderabad", "Hyderabad", "Telangana", "India"],
  ["jaipur", "Jaipur", "Rajasthan", "India"],
  ["jaisalmer", "Jaisalmer", "Rajasthan", "India"],
  ["jodhpur", "Jodhpur", "Rajasthan", "India"],
  ["kochi", "Kochi", "Kerala", "India"],
  ["kolkata", "Kolkata", "West Bengal", "India"],
  ["leh", "Leh", "Ladakh", "India"],
  ["lucknow", "Lucknow", "Uttar Pradesh", "India"],
  ["madurai", "Madurai", "Tamil Nadu", "India"],
  ["manali", "Manali", "Himachal Pradesh", "India"],
  ["mumbai", "Mumbai", "Maharashtra", "India"],
  ["munnar", "Munnar", "Kerala", "India"],
  ["mussoorie", "Mussoorie", "Uttarakhand", "India"],
  ["mysuru", "Mysuru", "Karnataka", "India"],
  ["nainital", "Nainital", "Uttarakhand", "India"],
  ["new-delhi", "New Delhi", "Delhi", "India"],
  ["ooty", "Ooty", "Tamil Nadu", "India"],
  ["port-blair", "Port Blair", "Andaman and Nicobar Islands", "India"],
  ["puducherry", "Puducherry", "Puducherry", "India"],
  ["pune", "Pune", "Maharashtra", "India"],
  ["puri", "Puri", "Odisha", "India"],
  ["rishikesh", "Rishikesh", "Uttarakhand", "India"],
  ["shillong", "Shillong", "Meghalaya", "India"],
  ["shimla", "Shimla", "Himachal Pradesh", "India"],
  ["srinagar", "Srinagar", "Jammu and Kashmir", "India"],
  ["thiruvananthapuram", "Thiruvananthapuram", "Kerala", "India"],
  ["udaipur", "Udaipur", "Rajasthan", "India"],
  ["varanasi", "Varanasi", "Uttar Pradesh", "India"],
  ["abu-dhabi", "Abu Dhabi", "Abu Dhabi", "United Arab Emirates"],
  ["bali", "Bali", "Bali", "Indonesia"],
  ["bangkok", "Bangkok", null, "Thailand"],
  ["cappadocia", "Cappadocia", "Nevşehir", "Türkiye"],
  ["colombo", "Colombo", "Western Province", "Sri Lanka"],
  ["dubai", "Dubai", "Dubai", "United Arab Emirates"],
  ["interlaken", "Interlaken", "Bern", "Switzerland"],
  ["istanbul", "Istanbul", null, "Türkiye"],
  ["kathmandu", "Kathmandu", "Bagmati", "Nepal"],
  ["krabi", "Krabi", "Krabi", "Thailand"],
  ["kuala-lumpur", "Kuala Lumpur", null, "Malaysia"],
  ["london", "London", "England", "United Kingdom"],
  ["lucerne", "Lucerne", "Lucerne", "Switzerland"],
  ["male", "Malé", null, "Maldives"],
  ["paris", "Paris", "Île-de-France", "France"],
  ["phuket", "Phuket", "Phuket", "Thailand"],
  ["singapore", "Singapore", null, "Singapore"],
  ["tokyo", "Tokyo", null, "Japan"],
  ["zermatt", "Zermatt", "Valais", "Switzerland"],
  ["zurich", "Zurich", "Zurich", "Switzerland"],
];

export const stayCities: Place[] = rows.map(([code, city, state, country]) => ({
  code,
  city,
  state,
  country,
}));

// Road journeys within India only; islands are reached by sea or air.
export const busCities = stayCities.filter(
  (city) => city.country === "India" && city.code !== "port-blair",
);

export function city(code: string) {
  return stayCities.find((item) => item.code === code);
}
