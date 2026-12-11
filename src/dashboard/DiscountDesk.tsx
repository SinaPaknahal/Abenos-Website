"use client";
import { useState, useTransition } from "react";
import { useNotification } from "@/components/Notifications";
import { Icon } from "@/components/ui";
import { normalizeFa, toLatinDigits } from "@/lib/format";
import { saveCoupon, saveProductDiscount } from "./discountActions";
import { discountedPrice } from "./productDiscount";

type Coupon = { code: string; percent: number; active: boolean; capacity?: number | null; used?: number };
type Product = { slug: string; name: string; sku: string; category: string; price: number; oldPrice?: number };
const discountFilters = [
  { value: "all", label: "همه کالاها" },
  { value: "discounted", label: "دارای تخفیف" },
  { value: "regular", label: "بدون تخفیف" },
] as const;
const number = new Intl.NumberFormat("fa-IR");
const money = (value: number) => number.format(value * 10) + " ریال";
const percentInput = (value: string) => toLatinDigits(value).replace(/[^0-9]/g, "");

export function DiscountDesk({ coupons, products }: { coupons: Coupon[]; products: Product[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof discountFilters)[number]["value"]>("all");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [couponCode, setCouponCode] = useState("");
  const [couponPercent, setCouponPercent] = useState("");
  const [couponCapacity, setCouponCapacity] = useState("");
  const [editingCode, setEditingCode] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [percent, setPercent] = useState("");
  const [pending, start] = useTransition();
  const notify = useNotification();
  const search = normalizeFa(query.trim());
  const categories = [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b, "fa"));
  const matches = products.filter((product) =>
    (!category || category === product.category) &&
    (filter === "all" || (filter === "discounted") === (product.oldPrice != null && product.oldPrice > product.price)) &&
    normalizeFa(product.name + " " + product.sku).includes(search)
  );
  const pageSize = 12;
  const last = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, last);

  function run(action: () => Promise<{ ok: boolean; message: string }>, onSuccess?: () => void) {
    start(async () => {
      try {
        const result = await action();
        notify({ tone: result.ok ? "success" : "error", message: result.message });
        if (result.ok) onSuccess?.();
      } catch {
        notify({ tone: "error", message: "ذخیرهٔ تغییر انجام نشد." });
      }
    });
  }

  function resetCoupon() {
    setCouponCode("");
    setCouponPercent("");
    setCouponCapacity("");
    setEditingCode(false);
  }

  function changeProduct(product: Product, value: number) {
    run(() => saveProductDiscount({ slug: product.slug, price: product.price, oldPrice: product.oldPrice ?? null, percent: value }),
      () => { setSelected(null); setPercent(""); });
  }

  return <div className="support-dashboard discount-desk">
    <section className="admin-panel admin-change-desk">
      <header className="discount-heading"><Icon name="doc" aria-hidden="true" /><div>
        <h2>کد تخفیف پیش‌فاکتور</h2><p>ظرفیت بر اساس شمارهٔ موبایل یکتا است. آمار از زمان فعال شدن ثبت کد محاسبه می‌شود.</p>
      </div></header>
      <form className="admin-table-tools discount-form" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        form.set("operation", "save");
        run(() => saveCoupon(form), resetCoupon);
      }}>
        <label>کد تخفیف<input name="code" dir="ltr" placeholder="ABNOOS10" required minLength={3} maxLength={32} readOnly={editingCode} value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} /></label>
        <label>درصد تخفیف<input name="percent" dir="ltr" inputMode="numeric" placeholder="۱۰" required maxLength={3} value={couponPercent} onChange={(event) => setCouponPercent(percentInput(event.target.value))} /></label>
        <label>ظرفیت مشتری<input name="capacity" dir="ltr" inputMode="numeric" placeholder="خالی = بدون سقف" maxLength={7} value={couponCapacity} onChange={(event) => setCouponCapacity(percentInput(event.target.value))} /></label>
        <button className="admin-primary" disabled={pending}>{editingCode ? "ذخیرهٔ کد" : "افزودن کد"}</button>
        {editingCode && <button type="button" className="new-product-secondary" onClick={resetCoupon} disabled={pending}>انصراف</button>}
      </form>
      {coupons.length ? <ul className="discount-list">{coupons.map(({ code, percent: value, active, used = 0, capacity = null }) => <li key={code} className="discount-row">
        <div className="discount-title"><bdi>{code}</bdi><small>{number.format(value)}٪ تخفیف · {number.format(used)} شمارهٔ یکتا{capacity === null ? " · بدون سقف" : " از " + number.format(capacity) + " · " + number.format(Math.max(0, capacity - used)) + " جای خالی"}</small></div>
        <span className="admin-status" data-status={active ? "published" : "archived"}>{active ? "فعال" : "غیرفعال"}</span>
        <div className="discount-actions">
          <button type="button" className="new-product-secondary" disabled={pending} onClick={() => { setCouponCode(code); setCouponPercent(String(value)); setCouponCapacity(capacity === null ? "" : String(capacity)); setEditingCode(true); }}>ویرایش کد</button>
          <button type="button" className="new-product-secondary" disabled={pending} onClick={() => {
            const form = new FormData();
            form.set("code", code);
            form.set("operation", active ? "disable" : "enable");
            run(() => saveCoupon(form));
          }}>{active ? "غیرفعال‌کردن" : "فعال‌کردن"}</button>
        </div>
      </li>)}</ul> : <p className="admin-empty">هنوز کدی ثبت نشده است.</p>}
    </section>
    <section className="admin-panel admin-change-desk">
      <header className="discount-heading"><Icon name="box" aria-hidden="true" /><div>
        <h2>تخفیف کالا</h2><p>کالا را انتخاب کنید، درصد را وارد کنید و مبلغ نهایی را قبل از ذخیره ببینید.</p>
      </div></header>
      <div className="discount-filter-panel">
        <div className="admin-table-tools discount-filters">
          <input type="search" aria-label="نام یا کد کالا" placeholder="جست‌وجوی نام یا کد کالا" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          <select aria-label="دسته‌بندی کالا" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
            <option value="">همه دسته‌ها</option>{categories.map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>
        <div className="discount-filter-footer">
          <div className="discount-filter-options" role="group" aria-label="وضعیت تخفیف">
            {discountFilters.map(({ value, label }) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => { setFilter(value); setPage(1); }}>{label}</button>)}
          </div>
          <small role="status">{number.format(matches.length)} کالا</small>
        </div>
      </div>
      {matches.length ? <ul className="discount-list">{matches.slice((current - 1) * pageSize, current * pageSize).map((product) => {
        const open = selected === product.slug;
        const base = product.oldPrice ?? product.price;
        const value = Number(percent);
        const valid = percent !== "" && value >= 1 && value <= 100;
        return <li key={product.slug} className="discount-row discount-product-row">
          <div className="discount-title"><strong>{product.name}</strong><small>{product.oldPrice != null ? <s>{money(product.oldPrice)}</s> : "قیمت فروش فعلی"}</small></div>
          <strong className="discount-price">{money(product.price)}</strong>
          <div className="discount-actions"><button type="button" className="new-product-secondary" disabled={pending} aria-expanded={open} onClick={() => { setSelected(open ? null : product.slug); setPercent(""); }}>
            {open ? "بستن" : product.oldPrice != null ? "ویرایش تخفیف" : "افزودن تخفیف"}
          </button></div>
          {open && <form className="admin-table-tools discount-form discount-edit" onSubmit={(event) => { event.preventDefault(); if (valid) changeProduct(product, value); }}>
            <label>درصد تخفیف<input inputMode="numeric" dir="ltr" maxLength={3} required value={percent} onChange={(event) => setPercent(percentInput(event.target.value))} /></label>
            <div className="discount-final"><small>قیمت پس از تخفیف</small><strong>{valid ? money(discountedPrice(base, value)) : "—"}</strong></div>
            <button className="admin-primary" disabled={!valid || pending}>ذخیرهٔ تخفیف</button>
            {product.oldPrice != null && <button type="button" className="new-product-secondary" disabled={pending} onClick={() => changeProduct(product, 0)}>برداشتن تخفیف و بازگشت قیمت</button>}
          </form>}
        </li>;
      })}</ul> : <p className="admin-empty">کالایی با این فیلترها پیدا نشد.</p>}
      {last > 1 && <nav className="seo-links seo-list-pager" aria-label="صفحه‌بندی تخفیف کالا">
        <button type="button" className="new-product-secondary" disabled={current === 1} onClick={() => setPage(current - 1)}>قبلی</button>
        <span>صفحهٔ {number.format(current)} از {number.format(last)}</span>
        <button type="button" className="new-product-secondary" disabled={current === last} onClick={() => setPage(current + 1)}>بعدی</button>
      </nav>}
    </section>
  </div>;
}
