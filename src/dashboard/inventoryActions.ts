"use server";
import { revalidatePath } from "next/cache";
import { database, readCatalogue } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";

type Adjustment = { slug: string; previous: number | null; quantity: number };
const valid = (value: unknown) => typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 1_000_000_000;

export async function saveInventory(changes: Adjustment[]) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return { ok: false, message: "دسترسی ندارید." };
  if (!Array.isArray(changes) || !changes.length || changes.length > 100 ||
      changes.some((row) => !row || !/^[a-z0-9-]{1,100}$/.test(row.slug) || !valid(row.quantity) || row.previous !== null && !valid(row.previous)) ||
      new Set(changes.map(({ slug }) => slug)).size !== changes.length) return { ok: false, message: "تعداد واردشده معتبر نیست." };
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE abnoos_product_edits IN SHARE ROW EXCLUSIVE MODE");
    const catalogue = new Map((await readCatalogue(true, client)).map((row) => [row.product.slug, row]));
    for (const { slug, previous, quantity } of changes) {
      const current = catalogue.get(slug);
      if (!current || (current.quantity ?? null) !== previous) {
        await client.query("ROLLBACK");
        return { ok: false, message: "موجودی یکی از کالاها تغییر کرده است. صفحه را تازه‌سازی کنید." };
      }
      if (previous === quantity) continue;
      const stock = current.product.stock === "order" || current.minimumStock == null ? current.product.stock
        : quantity <= current.minimumStock ? "low" : "in";
      await client.query("INSERT INTO abnoos_product_edits(slug,fields) VALUES ($1,$2) ON CONFLICT (slug) DO UPDATE SET fields=abnoos_product_edits.fields || EXCLUDED.fields", [slug, { quantity, stock }]);
      await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,'inventory.update',$2)", [staff.username, slug]);
    }
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    return { ok: false, message: "ذخیرهٔ موجودی انجام نشد." };
  } finally { client.release(); }
  revalidatePath("/", "layout");
  return { ok: true, message: "موجودی کالاها ذخیره شد." };
}
