"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { database, readCatalogue } from "@/site/catalogue.server";
import { loadTaxonomy } from "@/site/taxonomy.server";

const messages: Record<string, string> = {
  input: "اطلاعات دسته‌بندی را بررسی کنید.",
  duplicate: "این نام قبلاً ثبت شده است.",
  "in-use": "برای حذف، ابتدا محصولات این دسته را جابه‌جا کنید.",
};

export async function changeCategory(form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return { ok: false as const, message: "دسترسی مدیریت دسته‌بندی را ندارید." };
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const operation = text("operation");
  const parent = text("parent");
  const child = text("child");
  const name = text("name");
  const id = "cat-" + randomUUID();
  const db = database();
  const client = await db.connect();
  let issue = "";
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE abnoos_taxonomy IN SHARE ROW EXCLUSIVE MODE");
    const categories = await loadTaxonomy(client);
    const category = categories.find(({ id }) => id === parent);
    let updated = categories;
    if (operation === "add" || operation === "add-sub") {
      if (!name || name.length > 100 || (operation === "add-sub" && !category)) issue = "input";
      else if ((operation === "add" ? categories : category!.subs).some((entry) => entry.name === name)) issue = "duplicate";
      else if (operation === "add") updated = [...categories, { id, name, short: name, description: "", subs: [] }];
      else updated = categories.map((entry) => entry.id === parent ? { ...entry, subs: [...entry.subs, { id, name }] } : entry);
    } else if (operation === "delete" && category && (!child || category.subs.some(({ id }) => id === child))) {
      const catalogue = await readCatalogue(true, client);
      if (catalogue.some(({ product }) => product.category === parent && (!child || product.sub === child))) issue = "in-use";
      else if (child) updated = categories.map((entry) => entry.id === parent ? { ...entry, subs: entry.subs.filter(({ id }) => id !== child) } : entry);
      else updated = categories.filter(({ id }) => id !== parent);
    } else issue = "input";
    if (!issue) {
      await client.query("INSERT INTO abnoos_taxonomy VALUES (true, $1::jsonb) ON CONFLICT (singleton) DO UPDATE SET categories = EXCLUDED.categories", [JSON.stringify(updated)]);
      await client.query("INSERT INTO abnoos_audit(actor, action, resource) VALUES ($1,$2,$3)", [staff.username, "category." + operation, child || parent || id]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  if (issue) return { ok: false as const, message: messages[issue] };
  revalidatePath("/", "layout");
  return {
    ok: true as const,
    categoryId: operation === "add" ? id : operation === "delete" && !child ? undefined : parent,
    message: operation === "add" ? "دسته اضافه شد." : operation === "add-sub" ? "زیردسته اضافه شد."
      : child ? "زیردسته حذف شد." : "دسته حذف شد.",
  };
}
