"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { type Category } from "@/content/products";
import type { readCatalogue } from "@/site/catalogue.server";
import { normalizeFa } from "@/lib/format";
import { GroupedPriceInput } from "./ProductPriceInput";
import { useNotification } from "@/components/Notifications";
import { saveInventory } from "./inventoryActions";
import { ProductVisual } from "@/components/ProductCard";
import { AdminTableCell } from "./AdminTableCell";

type Catalogue = Awaited<ReturnType<typeof readCatalogue>>;
const number = new Intl.NumberFormat("fa-IR");
const stockLabels = { in: "موجود", low: "محدود", order: "سفارشی", zero: "ناموجود" };
const publication = { draft: "پیش‌نویس", published: "منتشرشده", archived: "بایگانی" };
const pageSize = 10;

export function ProductTable({ categories, catalogue, inventory = false, initialQuery = "", initialStock = "", initialPublication = "" }: {
  categories: Category[]; catalogue: Catalogue; inventory?: boolean; initialQuery?: string; initialStock?: string; initialPublication?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("");
  const [state, setState] = useState(initialPublication);
  const [stock, setStock] = useState(initialStock);
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [updates, setUpdates] = useState<Record<string, string>>({});
  const [bulk, setBulk] = useState("");
  const [pending, start] = useTransition();
  const notify = useNotification();
  const entries = catalogue.filter(({ product, status, brand, quantity }) =>
    normalizeFa([product.name, product.sku, brand].join(" ")).includes(normalizeFa(query.trim())) &&
    (!category || product.category === category) && (!state || state === status) && (!stock || (stock === "zero" ? quantity === 0 : quantity !== 0 && product.stock === stock))
  ).sort((a, b) => sort === "price" ? a.product.price - b.product.price : b.product.added - a.product.added);
  const last = Math.max(1, Math.ceil(entries.length / pageSize));
  const current = Math.min(page, last);
  const rows = entries.slice((current - 1) * pageSize, current * pageSize);
  const selected = Object.keys(updates);
  const changes = catalogue.flatMap(({ product, quantity }) => /^\d+$/.test(updates[product.slug] ?? "") && quantity !== Number(updates[product.slug])
    ? [{ slug: product.slug, previous: quantity ?? null, quantity: Number(updates[product.slug]) }] : []);
  const invalid = Object.values(updates).some((value) => value !== "" && (!/^\d+$/.test(value) || Number(value) > 1_000_000_000));

  return (
    <section className={`admin-panel admin-product-list${inventory ? " admin-inventory-list" : ""}`}>
      <div className="admin-table-tools admin-product-filters">
        <input type="search" aria-label="نام، برند یا کد کالا" placeholder="نام، برند یا کد کالا" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <select aria-label="دسته‌بندی" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">همه دسته‌ها</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select aria-label="وضعیت انتشار" value={state} onChange={(e) => { setState(e.target.value); setPage(1); }}>
          <option value="">همه وضعیت‌ها</option>{Object.entries(publication).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select aria-label="موجودی" value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }}>
          <option value="">همه موجودی‌ها</option>{Object.entries(stockLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select aria-label="ترتیب" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="new">تازه‌ترین</option><option value="price">کمترین قیمت</option>
        </select>
      </div>
      {inventory && <div className="admin-change-toolbar admin-inventory-toolbar">
        <div className="admin-inventory-toolbar-head">
          <div><h2>ویرایش گروهی موجودی</h2><p className="support-muted">برای تغییر تکی، تعداد جدید را در ردیف کالا وارد کنید. صفر یعنی ناموجود.</p></div>
          <button type="button" className="new-product-secondary" disabled={!rows.length || pending} onClick={() => setUpdates((previous) => ({
            ...Object.fromEntries(rows.map(({ product, quantity }) => [product.slug, quantity == null ? "" : String(quantity)])), ...previous,
          }))}>انتخاب این صفحه</button>
        </div>
        {selected.length > 0 && <div className="admin-inventory-bulk">
          <div className="admin-inventory-selection">
            <span>{number.format(selected.length)} کالا انتخاب شده</span>
            <button type="button" className="new-product-secondary" disabled={pending} onClick={() => { setUpdates({}); setBulk(""); }}>لغو انتخاب</button>
          </div>
          <div className="admin-inventory-bulk-input">
            <GroupedPriceInput aria-label="تعداد مشترک" placeholder="تعداد مشترک" value={bulk} onValueChange={setBulk} />
            <button type="button" className="new-product-secondary" disabled={pending || !/^\d+$/.test(bulk) || Number(bulk) > 1_000_000_000} onClick={() => setUpdates(Object.fromEntries(selected.map((slug) => [slug, bulk])))}>اعمال تعداد</button>
          </div>
        </div>}
      </div>}
      {inventory && selected.length > 0 && <div className="admin-change-footer admin-inventory-save">
        <span role="status">{invalid ? "تعداد واردشده را بررسی کنید." : changes.length > 100 ? "حداکثر ۱۰۰ تغییر در هر ذخیره." : changes.length ? `${number.format(changes.length)} تغییر آمادهٔ ذخیره` : "تعداد جدید را وارد کنید."}</span>
        <button type="button" className="admin-primary" disabled={pending || invalid || !changes.length || changes.length > 100} onClick={() => start(async () => {
          try {
            const result = await saveInventory(changes);
            notify({ tone: result.ok ? "success" : "error", message: result.message });
            if (result.ok) { setUpdates({}); setBulk(""); }
          } catch { notify({ tone: "error", message: "ذخیرهٔ موجودی انجام نشد." }); }
        })}>{pending ? "در حال ذخیره…" : "ذخیرهٔ موجودی"}</button>
      </div>}
      {entries.length ? <div className="admin-table-scroll" tabIndex={0} role="region" aria-label="جدول محصولات">
        <table className="admin-table admin-table--adaptive" role="table">
          <thead role="rowgroup"><tr role="row"><th scope="col">محصول</th><th scope="col">دسته / برند</th>{!inventory && <th scope="col">قیمت (ریال)</th>}<th scope="col">موجودی</th><th scope="col">{inventory ? "تعداد جدید" : "انتشار"}</th><th scope="col">عملیات</th></tr></thead>
          <tbody role="rowgroup">{rows.map(({ product, status, quantity, brand }) => (
            <tr key={product.slug} role="row" data-selected={inventory && product.slug in updates || undefined}>
              <th scope="row" role="rowheader">
                <div className="admin-table-product">
                  <div className="admin-thumb" aria-hidden="true"><ProductVisual product={product} /></div>
                  <div className="admin-product-identity"><span>{product.name}</span><bdi dir="ltr">{product.sku}</bdi></div>
                </div>
              </th>
              <AdminTableCell label="دسته / برند">{categories.find((item) => item.id === product.category)?.name}{brand && <small>{brand}</small>}</AdminTableCell>
              {!inventory && <AdminTableCell label="قیمت (ریال)">{number.format(product.price * 10)}{product.oldPrice && <small><s>{number.format(product.oldPrice * 10)}</s></small>}</AdminTableCell>}
              <AdminTableCell label="موجودی">{quantity === 0 ? stockLabels.zero : stockLabels[product.stock]}{quantity != null ? <small>{number.format(quantity)} عدد</small> : inventory && <small>تعداد ثبت نشده</small>}</AdminTableCell>
              {inventory ? <AdminTableCell label="تعداد جدید" className="admin-cell-quantity"><div className="admin-quantity-edit">
                <input type="checkbox" aria-label={"انتخاب " + product.name} checked={product.slug in updates} disabled={pending} onChange={(event) => {
                  const next = { ...updates };
                  if (event.target.checked) next[product.slug] = quantity == null ? "" : String(quantity); else delete next[product.slug];
                  setUpdates(next);
                }} />
                <GroupedPriceInput className="admin-price-input" aria-label={"تعداد جدید " + product.name} value={updates[product.slug] ?? ""} placeholder={quantity == null ? "—" : number.format(quantity)} disabled={pending}
                  onValueChange={(value) => setUpdates({ ...updates, [product.slug]: value })} />
              </div></AdminTableCell> : <AdminTableCell label="انتشار"><span className="admin-status" data-status={status}>{publication[status]}</span></AdminTableCell>}
              <AdminTableCell label="عملیات" className="admin-cell-actions"><Link href={"/admin?product=" + product.slug}>ویرایش</Link>{status === "published" && <Link href={"/products/" + product.slug}>نمایش</Link>}</AdminTableCell>
            </tr>
          ))}</tbody>
        </table>
      </div> : <p className="admin-empty">محصولی با این فیلترها پیدا نشد.</p>}
      <div className="admin-pagination"><span>{number.format(entries.length)} محصول · صفحه {number.format(current)} از {number.format(last)}</span>
        <button disabled={current === 1} onClick={() => setPage(current - 1)}>قبلی</button>
        <button disabled={current === last} onClick={() => setPage(current + 1)}>بعدی</button>
      </div>
    </section>
  );
}
