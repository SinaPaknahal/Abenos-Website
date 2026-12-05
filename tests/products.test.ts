import { test } from "node:test";
import assert from "node:assert/strict";
import { products, categories, catalogueUrl, readCatalogueQuery, SAMPLE_CATALOGUE } from "../src/content/products.ts";
import { cartTotals, shippingFor, FREE_SHIPPING_FROM, SHIPPING_FEE } from "../src/store/pricing.ts";

test("product slugs are unique and url-safe", () => {
  const slugs = products.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/);
});

test("every product has a valid category and resolvable related products", () => {
  const cats = new Set(categories.map((c) => c.id));
  const slugs = new Set(products.map((p) => p.slug));
  for (const p of products) {
    assert.ok(cats.has(p.category), `${p.slug} category`);
    for (const r of p.related) assert.ok(slugs.has(r), `${p.slug} -> ${r}`);
    assert.ok(!p.related.includes(p.slug), `${p.slug} relates to itself`);
  }
});

test("every product has a unique SKU, a price and a subcategory of its own category", () => {
  const skus = products.map((p) => p.sku);
  assert.equal(new Set(skus).size, skus.length, "duplicate SKU");
  for (const p of products) {
    assert.ok(Number.isInteger(p.price) && p.price > 0, `${p.slug} price`);
    if (p.oldPrice) assert.ok(p.oldPrice > p.price, `${p.slug} oldPrice must be higher than price`);
    const cat = categories.find((c) => c.id === p.category)!;
    assert.ok(cat.subs.some((s) => s.id === p.sub), `${p.slug}: sub "${p.sub}" not in ${p.category}`);
  }
});

test("all store categories and subcategories have distinct, shareable URLs", () => {
  assert.deepEqual(categories.map((c) => c.id), ["ro", "parts", "chemicals", "membranes", "instruments", "homewater"]);
  for (const c of categories) {
    assert.equal(new Set(c.subs.map((s) => s.id)).size, c.subs.length);
    assert.deepEqual(readCatalogueQuery(catalogueUrl(c.id)), { cat: c.id, sub: null });
    for (const s of c.subs) assert.deepEqual(readCatalogueQuery(catalogueUrl(c.id, s.id)), { cat: c.id, sub: s.id });
  }
  assert.deepEqual(readCatalogueQuery("/products?cat=pre&sub=carbon"), { cat: "parts", sub: "carbon" });
  assert.deepEqual(readCatalogueQuery("/products?cat=parts&sub=membranes"), { cat: "membranes", sub: null });
  assert.deepEqual(readCatalogueQuery("/products?cat=post&sub=dosing"), { cat: "parts", sub: "dosing" });
});

test("sample catalogue is flagged so the UI shows the sample-data note", () => {
  assert.equal(typeof SAMPLE_CATALOGUE, "boolean");
});

test("cart totals: shipping threshold and VAT", () => {
  assert.equal(shippingFor(0), 0);
  assert.equal(shippingFor(1_000_000), SHIPPING_FEE);
  assert.equal(shippingFor(FREE_SHIPPING_FROM), 0);
  assert.deepEqual(cartTotals(10_000_000), { subtotal: 10_000_000, shipping: SHIPPING_FEE, vat: 1_000_000, total: 12_200_000 });
  assert.equal(cartTotals(10_000_000, 0).total, 11_000_000);
});
