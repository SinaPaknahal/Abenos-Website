import { randomBytes } from "node:crypto";
import { database, databaseConfigured, readCatalogue } from "@/site/catalogue.server";
import { toLatinDigits } from "@/lib/format";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const sameDevelopmentHost = process.env.NODE_ENV === "development" && host && origin === url.protocol + "//" + host;
  if (origin !== url.origin && !sameDevelopmentHost) return new Response(null, { status: 403 });
  if (!databaseConfigured()) return new Response(null, { status: 503 });
  const input = await request.json().catch(() => null);
  const limits = { name: 140, company: 160, phone: 30, email: 254, product: 100, kind: 20, capacity: 120, message: 4000 };
  if (!input || Object.entries(limits).some(([key, limit]) => typeof input[key] !== "string" || input[key].length > limit))
    return new Response(null, { status: 400 });
  const fields = Object.fromEntries(Object.keys(limits).map((key) => [key, input[key].trim()]));
  const phone = toLatinDigits(fields.phone).replace(/[\s-]/g, "");
  if (fields.name.length < 2 || fields.message.length < 10 || !/^(?:0\d{10}|(?:\+98|0098)?9\d{9})$/.test(phone) ||
      (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) || !["tech","quote","consult"].includes(fields.kind))
    return new Response(null, { status: 400 });
  if (fields.product && !(await readCatalogue()).some(({ product }) => product.slug === fields.product))
    return new Response(null, { status: 400 });
  const reference = "ABN-" + randomBytes(6).toString("hex").toUpperCase();
  await database().query("INSERT INTO abnoos_inquiries (reference,payload) VALUES ($1,$2)", [reference, { ...fields, phone }]);
  return Response.json({ reference }, { status: 201 });
}
