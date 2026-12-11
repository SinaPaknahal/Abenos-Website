import { database, databaseConfigured } from "@/site/catalogue.server";
import { proformaOwner } from "@/site/proformaOwner.server";
import type { Order } from "@/store/account";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const id = new URL(request.url).searchParams.get("id");
  if (id !== null && !/^ABN-[A-F0-9]{12}$/.test(id)) return Response.json({ orders: [] }, { status: 404, headers });
  const owner = await proformaOwner();
  if (!owner || !databaseConfigured()) return Response.json({ orders: [] }, { headers, status: id ? 404 : 200 });
  const { rows } = await database().query<{ order: Order }>(
    "SELECT payload->'order' AS \"order\" FROM abnoos_inquiries WHERE payload->>'kind'='proforma' AND payload->>'owner'=$1 AND ($2::text IS NULL OR reference=$2) ORDER BY created_at DESC LIMIT 100",
    [owner, id],
  );
  return Response.json({ orders: rows.map(({ order }) => order) }, { headers, status: id && !rows.length ? 404 : 200 });
}
