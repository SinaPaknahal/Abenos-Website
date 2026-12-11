"use server";

import { revalidatePath } from "next/cache";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { database } from "@/site/catalogue.server";
import { getProduct } from "@/content/products";

type Change = { slug: string; previous: number; price: number };
const validPrice = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 100_000_000_000_000;
const ok = { ok: true, message: "قیمت‌ها ذخیره شدند." };

export async function publishPrices(changes: Change[]) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return { ok: false, message: "دسترسی ندارید." };
  if (!Array.isArray(changes) || changes.length === 0 || changes.length > 100 ||
      changes.some((change) => !change || typeof change.slug !== "string" || !/^[a-z0-9-]{1,100}$/.test(change.slug) ||
        !validPrice(change.previous) || !validPrice(change.price) || change.previous === change.price) ||
      new Set(changes.map(({ slug }) => slug)).size !== changes.length) {
    return { ok: false, message: "قیمت‌ها یا محصولات انتخاب‌شده معتبر نیستند." };
  }

  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE abnoos_product_edits IN SHARE ROW EXCLUSIVE MODE");
    const { rows } = await client.query<{ slug: string; fields: { price?: number; created?: { price: number } } }>(
      "SELECT slug, fields FROM abnoos_product_edits WHERE slug=ANY($1::text[])", [changes.map(({ slug }) => slug)]
    );
    const existing = new Map(rows.map(({ slug, fields }) => [slug, fields]));
    if (changes.some(({ slug, previous }) => {
      const fields = existing.get(slug);
      const base = getProduct(slug) ?? fields?.created;
      return !base || (fields?.price ?? base.price) !== previous;
    })) {
      await client.query("ROLLBACK");
      return { ok: false, message: "قیمت حداقل یک کالا تغییر کرده است. صفحه را تازه‌سازی و دوباره بررسی کنید." };
    }
    await client.query(`INSERT INTO abnoos_product_edits (slug,fields)
      SELECT slug, jsonb_build_object('price',price) FROM jsonb_to_recordset($1::jsonb) AS c(slug text,price bigint)
      ON CONFLICT (slug) DO UPDATE SET fields=abnoos_product_edits.fields || EXCLUDED.fields`, [JSON.stringify(changes)]);
    await client.query(`INSERT INTO abnoos_price_history (slug,actor,previous,price)
      SELECT slug,$2,previous,price FROM jsonb_to_recordset($1::jsonb) AS c(slug text,previous bigint,price bigint)`, [JSON.stringify(changes), staff.username]);
    await client.query(`INSERT INTO abnoos_audit (actor,action,resource)
      SELECT $2,'price.update',slug FROM jsonb_to_recordset($1::jsonb) AS c(slug text)`, [JSON.stringify(changes), staff.username]);
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    return { ok: false, message: "ذخیرهٔ قیمت‌ها انجام نشد." };
  } finally { client.release(); }
  revalidatePath("/", "layout");
  return ok;
}

export async function recordRate(form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return { ok: false, message: "دسترسی ندارید." };
  const currency = String(form.get("currency") ?? "").trim().toUpperCase();
  const raw = String(form.get("price") ?? "");
  const price = Number(raw) / 10;
  if (!/^[A-Z]{3}$/.test(currency) || !/^\d+$/.test(raw) || !validPrice(price) || price === 0)
    return { ok: false, message: "کد سه‌حرفی ارز و نرخ مثبت به ریال وارد کنید. نرخ باید مضرب ۱۰ ریال باشد." };
  await database().query("INSERT INTO abnoos_manual_rates (currency,price,actor) VALUES ($1,$2,$3)", [currency, price, staff.username]);
  revalidatePath("/admin");
  return { ok: true, message: "نرخ دستی ثبت شد." };
}
