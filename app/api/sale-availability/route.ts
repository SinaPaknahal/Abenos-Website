import { proformaOwner } from "@/site/proformaOwner.server";
import { readStoreSettings } from "@/site/storeControl.server";
import { database, readCatalogue, databaseConfigured } from "@/site/catalogue.server";
import { DEFAULT_PROFORMA_TAX, salesOpen } from "@/site/storeControl";
import { randomBytes } from "node:crypto";
import { toLatinDigits } from "@/lib/format";
import { proformaTotals } from "@/store/pricing";

export const dynamic = "force-dynamic";
export async function GET() {
  const open = salesOpen(await readStoreSettings());
  return Response.json({ open }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const localOrigin = process.env.NODE_ENV === "development" && origin === url.protocol + "//" + request.headers.get("host");
  if (origin !== url.origin && !localOrigin) return new Response(null, { status: 403 });
  const settings = await readStoreSettings();
  if (!salesOpen(settings)) return Response.json({ reason: "closed" }, { status: 409 });
  if (!databaseConfigured()) return Response.json({ reason: "unavailable" }, { status: 503 });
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
    if (!current || current.product.price <= 0 || (current.quantity != null && item.qty > current.quantity)) return Response.json({ reason: "stock" }, { status: 409 });
    if (item.price !== current.product.price) return Response.json({ reason: "price" }, { status: 409 });
  }
  let percent = 0;
  let couponCode: string | undefined;
  if (!Array.isArray(body) && body.code) {
    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    if (!/^[A-Z0-9-]{3,32}$/.test(code)) return Response.json({ reason: "coupon" }, { status: 422 });
    const { rows } = await database().query<{ percent: number }>("SELECT percent FROM abnoos_coupons WHERE code=$1 AND active", [code]);
    if (!rows.length) return Response.json({ reason: "coupon" }, { status: 422 });
    percent = rows[0].percent;
    couponCode = code;
  }
  if (!body.proforma) return Response.json({ open: true, percent });

  const { receiver, phone, company, email, expectedPercent } = body.proforma;
  const fields = { receiver, phone, company, email };
  if (Object.values(fields).some((value) => typeof value !== "string" || value.length > 500) ||
      typeof receiver !== "string" || receiver.trim().length < 3 || !/^(?:0|\+98|0098)?9[0-9]{9}$/.test(toLatinDigits(phone))) return Response.json({ reason: "invalid" }, { status: 400 });
  if (percent !== expectedPercent) return Response.json({ reason: "coupon" }, { status: 409 });
  const lines = items.map(({ slug, qty }) => ({ slug, qty, price: catalogue.get(slug)!.product.price, name: catalogue.get(slug)!.product.name }));
  const subtotal = lines.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = Math.round(subtotal * percent / 100);
  const taxPercent = settings.proformaTax ?? DEFAULT_PROFORMA_TAX;
  if (body.proforma.expectedTax !== taxPercent) return Response.json({ reason: "tax", taxPercent }, { status: 409 });
  const totals = proformaTotals(subtotal - discount, taxPercent);
  const id = "ABN-" + randomBytes(6).toString("hex").toUpperCase();
  const order = {
    ...totals, discount, id, lines, taxPercent, template: settings.proformaTemplate ?? "classic", at: Date.now(), status: "proforma", payment: "proforma",
    shippingMethod: "",
    address: { receiver, phone, city: "", line: "", postal: "" }, buyer: company.trim() || receiver,
  };
  const amount = new Intl.NumberFormat("fa-IR").format(totals.total * 10);
  const message = lines.map((item) => item.name + " × " + item.qty).join("، ") + " · مبلغ قابل پرداخت " + amount + " ریال";
  const owner = await proformaOwner(true);
  const couponCustomer = couponCode ? toLatinDigits(phone).slice(-10) : undefined;
  const payload = { kind: "proforma", name: receiver, phone, email, company, message, order, owner, couponCode, couponCustomer };
  if (couponCode) {
    const client = await database().connect();
    try {
      await client.query("BEGIN");
      const { rows: [coupon] } = await client.query<{ percent: number; capacity: number | null }>(
        "SELECT percent,capacity FROM abnoos_coupons WHERE code=$1 AND active FOR UPDATE", [couponCode],
      );
      if (!coupon || coupon.percent !== percent) {
        await client.query("ROLLBACK");
        return Response.json({ reason: "coupon" }, { status: 409 });
      }
      if (coupon.capacity !== null) {
        const { rows: [usage] } = await client.query<{ used: number; returning: boolean }>(
          `SELECT count(DISTINCT payload->>'couponCustomer')::int AS used,
            coalesce(bool_or(payload->>'couponCustomer'=$2),false) AS returning
           FROM abnoos_inquiries WHERE payload->>'kind'='proforma' AND payload->>'couponCode'=$1`,
          [couponCode, couponCustomer],
        );
        if (usage.used >= coupon.capacity && !usage.returning) {
          await client.query("ROLLBACK");
          return Response.json({ reason: "coupon" }, { status: 409 });
        }
      }
      await client.query("INSERT INTO abnoos_inquiries(reference,payload) VALUES ($1,$2)", [id, payload]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
  } else {
    await database().query("INSERT INTO abnoos_inquiries(reference,payload) VALUES ($1,$2)", [id, payload]);
  }
  return Response.json({ order }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}
