"use client";
import { useMemo, useRef, useState, useTransition } from "react";
import { useNotification } from "@/components/Notifications";
import { Icon } from "@/components/ui";
import { AdminTableCell } from "./AdminTableCell";
import { normalizeFa, toLatinDigits } from "@/lib/format";
import { publishPrices } from "./pricingActions";
import { GroupedPriceInput } from "./ProductPriceInput";

type Price = { slug: string; name: string; sku: string; category: string; price: number };
const number = new Intl.NumberFormat("fa-IR");
const amount = (text: string) => toLatinDigits(text).replace(/[,٬\s]/g, "");
const valid = (value: string) => /^\d+$/.test(value) && Number(value) <= 1_000_000_000_000_000;
const pageSize = 10;

export function PriceDesk({ products, restore }: { products: Price[]; restore?: { slug: string; price: string } }) {
  const [query, setQuery] = useState(restore ? products.find(({ slug }) => slug === restore.slug)?.sku ?? "" : "");
  const [category, setCategory] = useState("");
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>(restore ? { [restore.slug]: String(Number(restore.price) * 10) } : {});
  const [bulk, setBulk] = useState("");
  const [mode, setMode] = useState("amount");
  const [pending, start] = useTransition();
  const notify = useNotification();
  const catalogue = useMemo(() => products.map((product) => ({
    ...product, search: normalizeFa(product.name + " " + product.sku + " " + product.category),
  })), [products]);
  const categories = useMemo(() => [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b, "fa")), [products]);
  const list = useRef<HTMLDivElement>(null);
  const review = useRef<HTMLDialogElement>(null);
  const selectedIds = Object.keys(selected);
  const bySlug = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);
  const search = normalizeFa(query.trim());
  const matches = catalogue.filter((product) => (!category || product.category === category) && (!selectedOnly || product.slug in selected) && product.search.includes(search));
  const last = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, last);
  const rows = matches.slice((current - 1) * pageSize, current * pageSize);
  const changes = selectedIds.flatMap((slug) => {
    const product = bySlug.get(slug);
    return product && valid(selected[slug]) && Number(selected[slug]) % 10 === 0 && product.price !== Number(selected[slug]) / 10
      ? [{ slug, previous: product.price, price: Number(selected[slug]) / 10 }] : [];
  });
  const allVisible = rows.length > 0 && rows.every(({ slug }) => slug in selected);
  const invalid = Object.values(selected).some((value) => value !== "" && (!valid(value) || Number(value) % 10 !== 0));
  const bulkValid = valid(bulk) && (mode === "amount" ? Number(bulk) % 10 === 0 : Number(bulk) > 0 && Number(bulk) <= 100);
  function stageBulk() {
    const value = Number(bulk);
    const staged = selectedIds.flatMap((slug) => {
      const product = bySlug.get(slug);
      return product ? [[slug, String(mode === "amount" ? value : Math.round(product.price * (100 + (mode === "increase" ? value : -value)) / 100) * 10)]] : [];
    });
    if (staged.some(([, price]) => !valid(price))) {
      notify({ tone: "error", message: "مبلغ یکی از کالاها خارج از محدوده است." });
      return;
    }
    setSelected(Object.fromEntries(staged));
  }
  function save() {
    start(async () => {
      try {
        const result = await publishPrices(changes);
        notify({ tone: result.ok ? "success" : "error", message: result.message });
        if (result.ok) { review.current?.close(); setSelected({}); setSelectedOnly(false); }
      } catch {
        notify({ tone: "error", message: "ذخیرهٔ قیمت‌ها انجام نشد." });
      }
    });
  }
  function goToPage(next: number) {
    setPage(next);
    list.current?.scrollIntoView({ block: "start" });
  }
  return <section className="admin-panel admin-change-desk price-desk" id="bulk-pricing">
    <p className="support-muted">«قیمت فعلی» مبلغ فروشگاه است. «قیمت جدید» پس از تأیید شما جایگزین آن می‌شود.</p>
    <div className="admin-table-tools price-desk-filters">
      <input type="search" aria-label="جست‌وجوی کالا" placeholder="نام یا کد کالا" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
      <select aria-label="دسته‌بندی کالا" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
        <option value="">همه دسته‌ها</option>
        {categories.map((name) => <option key={name}>{name}</option>)}
      </select>
      <button type="button" className="new-product-secondary" disabled={!rows.length || pending} onClick={() => {
        const next = { ...selected };
        rows.forEach(({ slug, price }) => { if (allVisible) delete next[slug]; else next[slug] ??= String(price * 10); });
        setSelected(next); if (!Object.keys(next).length) setSelectedOnly(false);
      }}>{allVisible ? "لغو انتخاب این صفحه" : "انتخاب این صفحه"}</button>
    </div>
    {selectedIds.length > 0 && <section className="admin-change-toolbar price-desk-bulk" aria-labelledby="price-desk-bulk-title">
      <header className="price-desk-selection">
        <div className="price-desk-bulk-heading">
          <span className="store-control-icon"><Icon name="sort" aria-hidden="true" /></span>
          <div><h2 id="price-desk-bulk-title">تغییر گروهی قیمت</h2><p>{number.format(selectedIds.length)} کالا انتخاب شده</p></div>
        </div>
        <div className="price-desk-selection-tools">
          <label><input type="checkbox" checked={selectedOnly} onChange={(event) => { setSelectedOnly(event.target.checked); setPage(1); }} /> فقط انتخاب‌شده‌ها</label>
          <button type="button" className="new-product-secondary" disabled={pending} onClick={() => { setSelected({}); setSelectedOnly(false); setBulk(""); }}>لغو انتخاب</button>
        </div>
      </header>
      <div className="admin-table-tools price-desk-bulk-fields">
        <label>نوع تغییر<select value={mode} onChange={(event) => { setMode(event.target.value); setBulk(""); }}>
          <option value="amount">قیمت یکسان</option><option value="increase">افزایش درصدی</option><option value="decrease">کاهش درصدی</option>
        </select></label>
        <label>{mode === "amount" ? "مبلغ (ریال)" : "درصد تغییر"}
          {mode === "amount"
            ? <GroupedPriceInput placeholder="مثلاً ۱٬۵۰۰٬۰۰۰" value={bulk} onValueChange={setBulk} />
            : <input inputMode="numeric" dir="ltr" placeholder="۱ تا ۱۰۰" value={bulk} onChange={(event) => setBulk(amount(event.target.value))} />}
        </label>
        <button type="button" className="admin-primary" disabled={!bulkValid || pending} onClick={stageBulk}>اعمال به قیمت جدید</button>
      </div>
      <p className="support-muted">برای ثبت در فروشگاه، تغییرات را مرور و انتشار را تأیید کنید.</p>
    </section>}
    <div className="admin-change-footer price-desk-review" data-active={changes.length > 0 || invalid}>
      <span role="status">{invalid ? "مبالغ باید عدد صحیح و مضرب ۱۰ ریال باشند." : changes.length > 100 ? "حداکثر ۱۰۰ تغییر در هر نوبت." : `${number.format(changes.length)} تغییر آمادهٔ بررسی`}</span>
      <button type="button" className="admin-primary" aria-haspopup="dialog" aria-controls="price-desk-preview" disabled={pending || invalid || !changes.length || changes.length > 100} onClick={() => review.current?.showModal()}>مرور تغییرات</button>
    </div>
    <dialog ref={review} className="price-desk-preview" id="price-desk-preview" aria-labelledby="price-desk-preview-title" onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <header>
        <div><h2 id="price-desk-preview-title">پیش‌نمایش قیمت‌ها</h2><small>مبالغ به ریال</small></div>
        <button type="button" className="admin-icon" aria-label="بستن پیش‌نمایش" disabled={pending} onClick={() => review.current?.close()}><Icon name="close" aria-hidden="true" /></button>
      </header>
      <ul>{changes.map(({ slug, previous, price }) => <li key={slug}>
        <strong>{bySlug.get(slug)?.name}</strong>
        <dl>
          <div><dt>قیمت فعلی</dt><dd>{number.format(previous * 10)}</dd></div>
          <div><dt>قیمت جدید</dt><dd>{number.format(price * 10)}</dd></div>
        </dl>
      </li>)}</ul>
      <footer>
        <button type="button" className="new-product-secondary" disabled={pending} onClick={() => review.current?.close()}>بازگشت به ویرایش</button>
        <button type="button" className="admin-primary" disabled={pending || invalid || !changes.length || changes.length > 100} onClick={save}>{pending ? "در حال انتشار…" : "تأیید و انتشار قیمت‌ها"}</button>
      </footer>
    </dialog>
    {rows.length ? <div ref={list} className="admin-table-scroll" role="region" aria-label="جدول قیمت‌ها">
      <table className="admin-table admin-table--adaptive" role="table">
        <thead role="rowgroup"><tr role="row"><th scope="col">انتخاب</th><th scope="col">کالا</th><th scope="col">قیمت فعلی</th><th scope="col">قیمت جدید</th></tr></thead>
        <tbody role="rowgroup">{rows.map((product) => <tr key={product.slug} role="row" data-selected={product.slug in selected || undefined}>
          <AdminTableCell label="انتخاب" className="price-desk-select"><input type="checkbox" disabled={pending} aria-label={"انتخاب " + product.name} checked={product.slug in selected} onChange={(event) => {
            const next = { ...selected };
            if (event.target.checked) next[product.slug] = String(product.price * 10); else delete next[product.slug];
            setSelected(next); if (Object.keys(next).length === 0) setSelectedOnly(false);
          }} /></AdminTableCell>
          <th scope="row" role="rowheader"><div className="price-desk-item"><strong>{product.name}</strong><bdi dir="ltr">{product.sku}</bdi><small>{product.category}</small></div></th>
          <AdminTableCell label="قیمت فعلی"><bdi className="price-desk-current">{number.format(product.price * 10)} ریال</bdi></AdminTableCell>
          <AdminTableCell label="قیمت جدید"><GroupedPriceInput aria-label={"قیمت جدید " + product.name} className="admin-price-input" disabled={pending} placeholder="بدون تغییر" value={selected[product.slug] ?? ""} onValueChange={(value) => { setSelected({ ...selected, [product.slug]: value }); }} /></AdminTableCell>
        </tr>)}</tbody>
      </table>
    </div> : <p className="admin-empty">محصولی یافت نشد.</p>}
    {matches.length > 0 && <nav className="admin-pagination price-desk-pagination" aria-label="صفحه‌بندی قیمت‌ها">
      <span aria-live="polite">{number.format(matches.length)} کالا · صفحهٔ {number.format(current)} از {number.format(last)}</span>
      <button type="button" disabled={current === 1} onClick={() => goToPage(current - 1)}>قبلی</button>
      <button type="button" disabled={current === last} onClick={() => goToPage(current + 1)}>بعدی</button>
    </nav>}
  </section>;
}
