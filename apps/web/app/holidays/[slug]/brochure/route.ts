import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPackage } from "@/lib/api/catalog";
import { ownerTours } from "@/features/catalog/owner-tours";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const row = ownerTours.find(({ summary }) => summary.slug === slug);
  if (!row) return new Response(null, { status: 404 });
  const trip = await getPackage(row.summary.slug);
  if (trip.state !== "ok" || !trip.data.groupTour)
    return new Response(null, { status: 404 });
  const filename = row.summary.slug + ".pdf";
  const pdf = await readFile(
    join(process.cwd(), "content", "itineraries", filename),
  );
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + filename + '"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
