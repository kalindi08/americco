"use server";

import type { Search } from "@/features/flights/search";
import { flightPreview } from "@/lib/api/flights";

export async function previewFlight(search: Search) {
  return flightPreview(search);
}
