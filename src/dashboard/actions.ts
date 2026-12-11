"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { readTaxonomy, writeClassifiedProduct } from "@/site/taxonomy.server";
import { getProduct, type Stock } from "@/content/products";
import { database, databaseConfigured, insertProduct, readCatalogue, saveProduct, type ProductEdit } from "@/site/catalogue.server";
import { currentStaff, endStaffSession } from "./auth";
import { mediaUrl, specsFor } from "./productFields";
import { parseSeoOptions } from "@/site/seo";
import { can } from "./permissions";

export async function logout() {
  await endStaffSession();
  redirect("/login");
}

export async function updateSeo(slug: string, form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "seo")) redirect("/admin");
  const path = "/admin?view=seo&edit=" + encodeURIComponent(slug);
  const title = String(form.get("seoTitle") ?? "").trim();
  const description = String(form.get("seoDescription") ?? "").trim();
  const seoOptions = parseSeoOptions(form, form.get("confirmAdvanced") === "on");
  if (!seoOptions) redirect(path + "&error=input");
  const content = form.has("productName") ? {
    name: String(form.get("productName") ?? "").trim(),
    summary: String(form.get("productSummary") ?? "").trim(),
    body: String(form.get("productDescription") ?? "").trim(),
    features: String(form.get("productFeatures") ?? "").trim(),
    applications: String(form.get("productApplications") ?? "").trim(),
  } : null;
  const images = form.getAll("productImage").map(String);
  const alt = form.getAll("productImageAlt").map((value) => String(value).trim());
  if (content && (!content.name || content.name.length > 150 || !content.summary || content.summary.length > 500 ||
      content.body.length > 15000 || content.features.length > 3000 || content.applications.length > 3000 ||
      images.length !== alt.length || alt.some((value) => value.length > 180))) redirect(path + "&error=input");
  if (title.length > 70 || description.length > 170 || !(await readCatalogue(true)).some(({ product }) => product.slug === slug)) redirect(path + "&error=input");
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    const fields: Partial<ProductEdit> = { seoTitle: title, seoDescription: description, ...(form.has("socialTitle") || form.get("confirmAdvanced") === "on" ? { seoOptions } : {}) };
    if (content) {
      await client.query("LOCK TABLE abnoos_product_edits IN SHARE ROW EXCLUSIVE MODE");
      const current = (await readCatalogue(true, client)).find(({ product }) => product.slug === slug)?.product;
      if (!current || JSON.stringify(current.images ?? []) !== JSON.stringify(images)) {
        redirect(path + "&error=images");
      }
      const lines = (text: string) => text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
      Object.assign(fields, {
        name: content.name, summary: content.summary, description: lines(content.body),
        publicFields: { features: lines(content.features), applications: lines(content.applications) },
        imageAlt: Object.fromEntries(images.map((image, index) => [image, alt[index]])),
      });
    }
    await client.query(
      `INSERT INTO abnoos_product_edits (slug,fields) VALUES ($1,$2) ON CONFLICT (slug) DO UPDATE SET fields =
        abnoos_product_edits.fields || EXCLUDED.fields || CASE WHEN EXCLUDED.fields ? 'publicFields'
        THEN jsonb_build_object('publicFields', coalesce(abnoos_product_edits.fields->'publicFields','{}'::jsonb) || (EXCLUDED.fields->'publicFields'))
        ELSE '{}'::jsonb END || CASE WHEN EXCLUDED.fields ? 'seoOptions'
        THEN jsonb_build_object('seoOptions', coalesce(abnoos_product_edits.fields->'seoOptions','{}'::jsonb) || (EXCLUDED.fields->'seoOptions'))
        ELSE '{}'::jsonb END`,
      [slug, fields]
    );
    await client.query("INSERT INTO abnoos_audit (actor,action,resource) VALUES ($1,'seo.update',$2)", [staff.username, slug]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  revalidatePath("/", "layout");
  redirect(path + "&saved=1");
}

export async function updateProduct(slug: string, form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) redirect("/admin");
  if (!databaseConfigured()) redirect("/admin");
  const categories = await readTaxonomy();
  const existing = (await readCatalogue(true)).find(({ product }) => product.slug === slug);
  if (slug && !existing) redirect("/admin?view=products");
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const price = Number(text("price")) / 10;
  const stock = text("stock");
  const name = text("name");
  const summary = text("summary");
  const description = text("description");
  const seoTitle = text("seoTitle");
  const seoDescription = text("seoDescription");
  const page = slug ? "/admin?product=" + encodeURIComponent(slug) : "/admin?view=new";
  const status = text("status") || "draft";
  const brand = text("brand");
  const partNumber = text("partNumber");
  const quantity = text("quantity") ? Number(text("quantity")) : null;
  const oldPrice = text("oldPrice") ? Number(text("oldPrice")) / 10 : null;
  if (!name || name.length > 150 || !summary || summary.length > 500 || description.length > 15000 ||
      !/^\d+$/.test(text("price")) || !Number.isSafeInteger(price) || price > Math.floor(Number.MAX_SAFE_INTEGER / 100) ||
      !["draft", "published", "archived"].includes(status) || brand.length > 100 || partNumber.length > 100 ||
      (quantity != null && (!Number.isSafeInteger(quantity) || quantity < 0)) ||
      (oldPrice != null && (!Number.isSafeInteger(oldPrice) || oldPrice <= price)) ||
      !["in", "low", "order"].includes(stock) || seoTitle.length > 70 || seoDescription.length > 170) redirect(page + "&error=input");
  const fields: ProductEdit = { name, summary, description: description.split(/\n+/).filter(Boolean), price,
    stock: stock as Stock, status: status as ProductEdit["status"], brand, partNumber, quantity, oldPrice, seoTitle, seoDescription };
  if (!can(staff.role, "seo")) {
    delete fields.seoTitle;
    delete fields.seoDescription;
  }
  const target = slug || text("slug").toLowerCase();
  if (slug) {
    if (form.has("classification") && existing) {
      const [categoryId, subId] = text("classification").split("/");
      const category = categories.find(({ id }) => id === categoryId);
      const sub = category?.subs.find(({ id }) => id === subId);
      const sku = text("sku");
      const lines = (key: string) => text(key).split(/\n+/).map((value) => value.trim()).filter(Boolean);
      const inputImages = lines("imageList");
      const images = inputImages.map((url) => existing.product.images?.includes(url) ? url : mediaUrl(url));
      const related = lines("related");
      const specs = lines("specList").map((line) => {
        const [label, value, unit] = line.split("|").map((part) => part.trim());
        return { label, value: value || null, unit: unit || undefined };
      });
      const minimumStock = text("minimumStock") ? Number(text("minimumStock")) : null;
      const all = await readCatalogue(true);
      if (!category || !sub || !sku || sku.length > 80 || text("model").length > 100 ||
          all.some(({ product }) => product.slug !== slug && product.sku.toLowerCase() === sku.toLowerCase()) ||
          inputImages.length > 8 || inputImages.some((url) => url.length > 2000) || images.some((url) => url == null) ||
          specs.length > 40 || specs.some(({ label, value, unit }) => !label || label.length > 130 || (value?.length ?? 0) > 180 || (unit?.length ?? 0) > 60) ||
          related.length > 15 || related.some((id) => id === slug || !all.some(({ product }) => product.slug === id)) ||
          text("features").length > 3000 || text("applications").length > 3000 ||
          (minimumStock != null && (!Number.isSafeInteger(minimumStock) || minimumStock < 0))) redirect(page + "&error=input");
      fields.minimumStock = minimumStock;
      if (fields.stock === "in" && quantity != null && minimumStock != null && quantity <= minimumStock) fields.stock = "low";
      fields.publicFields = { category: category.id, sub: sub.id, sku, latin: text("model") || name, specs,
        images: images.filter((url): url is string => url !== null), related: [...new Set(related)], features: lines("features"), applications: lines("applications"),
        featured: form.has("featured"), priceFrom: form.has("priceFrom") };
    }
    const category = fields.publicFields?.category ?? existing!.product.category;
    const sub = fields.publicFields?.sub ?? existing!.product.sub;
    if (!await writeClassifiedProduct(category, sub, async (client) => {
      await client.query("LOCK TABLE abnoos_product_edits IN SHARE ROW EXCLUSIVE MODE");
      const current = (await readCatalogue(true, client)).find(({ product }) => product.slug === slug);
      if (!current) return false;
      await saveProduct(slug, fields, client);
      if (current.product.price !== price) await client.query(
        "INSERT INTO abnoos_price_history(slug,actor,previous,price) VALUES ($1,$2,$3,$4)", [slug, staff.username, current.product.price, price],
      );
      return true;
    })) redirect(page + "&error=input");
  } else {
    const category = categories.find((entry) => entry.id === text("category"));
    const sku = text("sku");
    const sub = category?.subs.find((item) => item.id === text("subcategory")) ?? (!text("subcategory") ? category?.subs[0] : undefined);
    const model = text("model");
    const imageInputs = form.getAll("images").map(String);
    const images = imageInputs.map(mediaUrl);
    const minimumStock = text("minimumStock") ? Number(text("minimumStock")) : null;
    const features = text("features").split(/\n+/).map((value) => value.trim()).filter(Boolean);
    const applications = text("applications").split(/\n+/).map((value) => value.trim()).filter(Boolean);
    const specs = specsFor(text("category")).flatMap((label, index) => {
      const value = text("spec-" + index);
      return value ? [{ label, value }] : [];
    });
    if (!category || !sub || !sku || sku.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(target) ||
        target.length > 100 || getProduct(target) || model.length > 100 ||
        (await readCatalogue(true)).some(({ product }) => product.sku.toLowerCase() === sku.toLowerCase()) ||
        imageInputs.length > 8 || imageInputs.some((url) => url.length > 2000) || images.some((url) => url == null) ||
        (minimumStock != null && (!Number.isSafeInteger(minimumStock) || minimumStock < 0)) ||
        text("features").length > 3000 || text("applications").length > 3000 || specs.some(({ value }) => value.length > 180)) redirect(page + "&error=input");
    if (minimumStock !== null) fields.minimumStock = minimumStock;
    if (fields.stock === "in" && quantity != null && minimumStock != null && quantity <= minimumStock) fields.stock = "low";
    const { name, summary, description, price, stock } = fields;
    const created = await writeClassifiedProduct(category.id, sub.id, (client) => insertProduct({
      slug: target, name, summary, description, price, stock, sku, latin: model || name, category: category.id, sub: sub.id,
      visual: "skid", added: Date.now(), features, applications, specs, related: [], images: images.filter((url): url is string => url !== null), featured: text("featured") === "1",
    }, fields, client));
    if (!created) redirect(page + "&error=input");
  }
  revalidatePath("/", "layout");
  const inventoryChanged = existing && (existing.product.stock !== stock || (existing.quantity ?? null) !== quantity);
  await database().query(
    "INSERT INTO abnoos_audit (actor,action,resource) SELECT $1, event, $3 FROM unnest($2::text[]) AS event",
    [staff.username, inventoryChanged ? ["product.update", "inventory.update"] : [slug ? "product.update" : "product.create"], target]
  );
  redirect("/admin?product=" + encodeURIComponent(target) + "&saved=1");
}

export async function manageStaff(form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "staff")) redirect("/admin");
  const username = String(form.get("username") ?? "");
  const action = String(form.get("action") ?? "");
  if (!/^[a-z][a-z0-9.]{2,63}$/.test(username) || !["activate", "deactivate", "revoke"].includes(action)) redirect("/admin?view=staff");
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    if (action !== "revoke") {
      const result = await client.query("UPDATE abnoos_staff SET active=$2 WHERE username=$1 AND role <> 'SUPER_ADMIN' RETURNING username", [username, action === "activate"]);
      if (result.rowCount !== 1) throw new Error("Account unavailable for status change");
    }
    if (action !== "activate") await client.query("DELETE FROM abnoos_staff_sessions WHERE username=$1", [username]);
    await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,$2,$3)", [staff.username, "staff." + action, username]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  redirect("/admin?view=staff&saved=1");
}
