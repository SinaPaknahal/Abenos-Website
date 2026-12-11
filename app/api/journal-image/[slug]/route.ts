import { database, databaseConfigured } from "@/site/catalogue.server";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!databaseConfigured() || !/^[\p{Letter}\p{Number}-]{1,100}$/u.test(slug)) return new Response(null, { status: 404 });
  const { rows } = await database().query<{ image: Buffer; mime: string }>(
    "SELECT image,mime FROM abnoos_journal WHERE slug=$1 AND published AND image IS NOT NULL", [slug]
  );
  if (!rows.length) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(rows[0].image), { headers: {
    "Content-Type": rows[0].mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=86400",
  } });
}
