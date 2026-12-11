"use server";
import { revalidatePath } from "next/cache";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { database, readCatalogue } from "@/site/catalogue.server";
import { toLatinDigits } from "@/lib/format";
import { discountedPrice } from "./productDiscount";

export async function saveCoupon(form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return { ok: false, message: "دسترسی ندارید." };
  const code = String(form.get("code") ?? "").trim().toUpperCase();
  const operation = form.get("operation");
  const rate = toLatinDigits(String(form.get("percent") ?? "").trim());
  const percent = Number(rate);
  const capacityText = toLatinDigits(String(form.get("capacity") ?? "").trim());
  const capacity = capacityText ? Number(capacityText) : null;
  if (!/^[A-Z0-9-]{3,32}$/.test(code) ||
      (operation === "save" && (!/^\d+$/.test(rate) || percent < 1 || percent > 100 ||
        (capacity !== null && (!/^\d{1,7}$/.test(capacityText) || capacity < 1)))) ||
      !["save", "enable", "disable"].some((value) => operation === value)) return { ok: false, message: "کد و درصد تخفیف معتبر نیست." };
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    const changed = operation === "save"
      ? await client.query("INSERT INTO abnoos_coupons(code,percent,capacity) VALUES ($1,$2,$3) ON CONFLICT (code) DO UPDATE SET percent=EXCLUDED.percent,capacity=EXCLUDED.capacity", [code, percent, capacity])
      : await client.query("UPDATE abnoos_coupons SET active=$2 WHERE code=$1", [code, operation === "enable"]);
    if (!changed.rowCount) {
      await client.query("ROLLBACK");
      return { ok: false, message: "این کد پیدا نشد." };
    }
    await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,$2,$3)", [staff.username, "coupon." + operation, code]);
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    return { ok: false, message: "ذخیرهٔ کد انجام نشد." };
  } finally { client.release(); }
  revalidatePath("/admin");
  return { ok: true, message: "کد تخفیف به‌روزرسانی شد." };
}

export async function saveProductDiscount(input: { slug: string; price: number; oldPrice: number | null; percent: number }) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return { ok: false, message: "دسترسی ندارید." };
  if (!input || typeof input.slug !== "string" || !/^[a-z0-9-]{1,100}$/.test(input.slug) ||
      !Number.isInteger(input.percent) || input.percent < 0 || input.percent > 100) {
    return { ok: false, message: "درصد تخفیف معتبر نیست." };
  }
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE abnoos_product_edits IN SHARE ROW EXCLUSIVE MODE");
    const current = (await readCatalogue(true, client)).find(({ product }) => product.slug === input.slug)?.product;
    if (!current || current.price !== input.price || (current.oldPrice ?? null) !== input.oldPrice) {
      await client.query("ROLLBACK");
      return { ok: false, message: "قیمت کالا تغییر کرده است. صفحه را تازه‌سازی کنید." };
    }
    const base = current.oldPrice ?? current.price;
    const price = discountedPrice(base, input.percent);
    if (input.percent > 0 && price >= base) {
      await client.query("ROLLBACK");
      return { ok: false, message: "این درصد مبلغ فروش را تغییر نمی‌دهد." };
    }
    await client.query("INSERT INTO abnoos_product_edits(slug,fields) VALUES ($1,$2) ON CONFLICT (slug) DO UPDATE SET fields=abnoos_product_edits.fields || EXCLUDED.fields",
      [input.slug, { price, oldPrice: input.percent > 0 ? base : null }]);
    if (price !== current.price) await client.query("INSERT INTO abnoos_price_history(slug,actor,previous,price) VALUES ($1,$2,$3,$4)", [input.slug, staff.username, current.price, price]);
    await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,'discount.product',$2)", [staff.username, input.slug]);
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    return { ok: false, message: "ذخیرهٔ تخفیف انجام نشد." };
  } finally { client.release(); }
  revalidatePath("/", "layout");
  return { ok: true, message: input.percent ? "تخفیف کالا ذخیره شد." : "تخفیف برداشته شد و قیمت قبلی برگشت." };
}
