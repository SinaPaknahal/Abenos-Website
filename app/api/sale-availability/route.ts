import { readStoreSettings } from "@/site/storeControl.server";
import { database, readCatalogue } from "@/site/catalogue.server";
import { salesOpen } from "@/site/storeControl";

export const dynamic = "force-dynamic";
export async function GET() {
  const open = salesOpen(await readStoreSettings());
  return Response.json({ open }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!salesOpen(await readStoreSettings())) return Response.json({ reason: "closed" }, { status: 409 });
  const body = await request.json().catch(() => null);
  const items = Array.isArray(body) ? body : body?.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > 100 ||
    items.some((item) => !item || typeof item.slug !== "string" || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99 || !Number.isSafeInteger(item.price)) ||
    new Set(items.map(({ slug }) => slug)).size !== items.length) {
    return Response.json({ reason: "invalid" }, { status: 400 });
  }
  const catalogue = new Map((await readCatalogue()).map((entry) => [entry.product.slug, entry]));
  for (const item of items) {
    const current = catalogue.get(item.slug);
    if (!current || (current.quantity != null && item.qty > current.quantity)) return Response.json({ reason: "stock" }, { status: 409 });
    if (item.price !== current.product.price) return Response.json({ reason: "price" }, { status: 409 });
  }
  if (!Array.isArray(body) && body.code) {
    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    if (!/^[A-Z0-9-]{3,32}$/.test(code)) return Response.json({ reason: "coupon" }, { status: 422 });
    const { rows } = await database().query<{ percent: number }>("SELECT percent FROM abnoos_coupons WHERE code=$1 AND active", [code]);
    if (!rows.length) return Response.json({ reason: "coupon" }, { status: 422 });
    return Response.json({ open: true, percent: rows[0].percent });
  }
  return Response.json({ open: true });
}
