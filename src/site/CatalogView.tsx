"use client";
/**
 * Store: shop page. Categories + subcategories, search, price / availability filters
 * and sorting. Part of the shared store design system — identical under every
 * template (styles/store.css, scoped to `.store`).
 */
import { useEffect, useMemo, useState } from "react";
import { categories, products, SAMPLE_CATALOGUE, type CategoryId, type Product } from "@/content/products";
import { ProductCard } from "@/components/ProductCard";
import { useSiteUI } from "@/components/overlays";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { normalizeFa, faDigits } from "@/lib/format";

const SORTS = [
  { id: "featured", label: "پیشنهادی" },
  { id: "newest", label: "جدیدترین" },
  { id: "price-asc", label: "ارزان‌ترین" },
  { id: "price-desc", label: "گران‌ترین" },
  { id: "name", label: "نام محصول" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

const PRICE_BANDS = [
  { id: "u10", label: "تا ۱۰ میلیون تومان", test: (p: number) => p < 10e6 },
  { id: "10-100", label: "۱۰ تا ۱۰۰ میلیون", test: (p: number) => p >= 10e6 && p < 100e6 },
  { id: "100-1000", label: "۱۰۰ میلیون تا ۱ میلیارد", test: (p: number) => p >= 100e6 && p < 1e9 },
  { id: "1000", label: "بیش از ۱ میلیارد", test: (p: number) => p >= 1e9 },
] as const;

type Filters = { cat: CategoryId | null; sub: string | null; bands: string[]; inStock: boolean; onSale: boolean };
const EMPTY: Filters = { cat: null, sub: null, bands: [], inStock: false, onSale: false };

const sorters: Record<SortId, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(!!b.featured) - Number(!!a.featured) || b.added - a.added,
  newest: (a, b) => b.added - a.added,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, "fa"),
};

function readQuery(path: string): Pick<Filters, "cat" | "sub"> {
  const q = new URLSearchParams(path.split("?")[1] ?? "");
  const cat = categories.find((c) => c.id === q.get("cat"));
  const sub = cat?.subs.find((s) => s.id === q.get("sub"));
  return { cat: cat?.id ?? null, sub: sub?.id ?? null };
}

export function CatalogView() {
  const { path, push } = useNav();
  const { openInquiry } = useSiteUI();
  const [f, setF] = useState<Filters>(() => ({ ...EMPTY, ...readQuery(path) }));
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortId>("featured");
  const [sheet, setSheet] = useState(false);

  // follow links like /products?cat=pre&sub=carbon (header, footer, product pages)
  useEffect(() => setF((cur) => ({ ...cur, ...readQuery(path) })), [path]);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sheet]);

  /** keep the URL shareable without a navigation / scroll jump */
  const syncUrl = (cat: CategoryId | null, sub: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (url.hash.startsWith("#products")) url.hash = cat ? `#products-${cat}${sub ? "-" + sub : ""}` : "#products";
      else {
        url.searchParams.delete("cat");
        url.searchParams.delete("sub");
        if (cat) url.searchParams.set("cat", cat);
        if (cat && sub) url.searchParams.set("sub", sub);
      }
      history.replaceState(history.state, "", url);
    } catch {}
  };
  const pickCat = (cat: CategoryId | null, sub: string | null = null) => {
    setF((cur) => ({ ...cur, cat, sub }));
    syncUrl(cat, sub);
  };
  const reset = () => {
    setF(EMPTY);
    setQ("");
    syncUrl(null, null);
  };

  const base = useMemo(() => {
    const n = normalizeFa(q);
    return products.filter((p) => !n || normalizeFa(`${p.name} ${p.latin} ${p.summary} ${p.sku}`).includes(n));
  }, [q]);
  const list = useMemo(
    () =>
      base
        .filter(
          (p) =>
            (!f.cat || p.category === f.cat) &&
            (!f.sub || p.sub === f.sub) &&
            (!f.bands.length || PRICE_BANDS.some((b) => f.bands.includes(b.id) && b.test(p.price))) &&
            (!f.inStock || p.stock !== "order") &&
            (!f.onSale || !!p.oldPrice)
        )
        .sort(sorters[sort]),
    [base, f, sort]
  );

  const current = categories.find((c) => c.id === f.cat);
  const currentSub = current?.subs.find((s) => s.id === f.sub);
  const activeCount = (f.cat ? 1 : 0) + f.bands.length + Number(f.inStock) + Number(f.onSale);

  const filterPanel = (
    <div className="st-filters">
      <section className="st-filters__group" aria-labelledby="flt-cat">
        <h2 id="flt-cat" className="st-filters__title">دسته‌بندی</h2>
        <ul className="st-tree">
          <li>
            <button className="st-tree__item" aria-pressed={!f.cat} onClick={() => pickCat(null)}>
              همه محصولات <span className="num">{faDigits(base.length)}</span>
            </button>
          </li>
          {categories.map((c) => {
            const n = base.filter((p) => p.category === c.id).length;
            const open = f.cat === c.id;
            return (
              <li key={c.id}>
                <button className="st-tree__item" aria-pressed={open && !f.sub} aria-expanded={open} onClick={() => pickCat(c.id)}>
                  {c.name} <span className="num">{faDigits(n)}</span>
                </button>
                {open && (
                  <ul className="st-tree__subs">
                    {c.subs.map((s) => (
                      <li key={s.id}>
                        <button className="st-tree__sub" aria-pressed={f.sub === s.id} onClick={() => pickCat(c.id, f.sub === s.id ? null : s.id)}>
                          {s.name} <span className="num">{faDigits(base.filter((p) => p.sub === s.id).length)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="st-filters__group" aria-labelledby="flt-price">
        <h2 id="flt-price" className="st-filters__title">محدوده قیمت</h2>
        {PRICE_BANDS.map((b) => (
          <label key={b.id} className="st-check">
            <input
              type="checkbox"
              checked={f.bands.includes(b.id)}
              onChange={(e) => setF((cur) => ({ ...cur, bands: e.target.checked ? [...cur.bands, b.id] : cur.bands.filter((x) => x !== b.id) }))}
            />
            <span>{b.label}</span>
          </label>
        ))}
      </section>
      <section className="st-filters__group" aria-labelledby="flt-more">
        <h2 id="flt-more" className="st-filters__title">وضعیت</h2>
        <label className="st-switch">
          <span>فقط کالاهای موجود</span>
          <input type="checkbox" role="switch" checked={f.inStock} onChange={(e) => setF((cur) => ({ ...cur, inStock: e.target.checked }))} />
        </label>
        <label className="st-switch">
          <span>فقط تخفیف‌دار</span>
          <input type="checkbox" role="switch" checked={f.onSale} onChange={(e) => setF((cur) => ({ ...cur, onSale: e.target.checked }))} />
        </label>
      </section>
      {activeCount > 0 && (
        <button className="st-btn st-btn--outline st-btn--block" onClick={reset}>
          حذف همه فیلترها
        </button>
      )}
    </div>
  );

  return (
    <div className="store st-page">
      <header className="st-hero st-hero--compact">
        <div className="st-wrap">
          <nav className="st-crumbs" aria-label="مسیر صفحه">
            <NavLink to="/">خانه</NavLink>
            <Icon name="chevron" size={14} aria-hidden="true" />
            {current ? (
              <>
                <NavLink to="/products" onClick={(e) => (e.preventDefault(), pickCat(null))}>
                  فروشگاه
                </NavLink>
                <Icon name="chevron" size={14} aria-hidden="true" />
                {currentSub ? (
                  <>
                    <NavLink to={`/products?cat=${current.id}`} onClick={(e) => (e.preventDefault(), pickCat(current.id))}>
                      {current.short}
                    </NavLink>
                    <Icon name="chevron" size={14} aria-hidden="true" />
                    <span aria-current="page">{currentSub.name}</span>
                  </>
                ) : (
                  <span aria-current="page">{current.short}</span>
                )}
              </>
            ) : (
              <span aria-current="page">فروشگاه</span>
            )}
          </nav>
          <div className="st-hero__row">
            <div className="st-hero__text">
              <span className="st-eyebrow">
                فروشگاه تجهیزات <span className="latin">Abnoos Store</span>
              </span>
              <h1 className="st-title">{currentSub ? currentSub.name : current ? current.name : "تجهیزات تصفیه و شیرین‌سازی آب"}</h1>
              <p className="st-lead">
                {current
                  ? current.description
                  : "دستگاه‌های اسمز معکوس، پیش‌تصفیه، ضدعفونی، ممبران، پمپ و قطعات مصرفی؛ با قیمت، موجودی و مشخصات فنی."}
              </p>
            </div>
            <ul className="st-perks" aria-label="مزایای خرید">
              <li>
                <Icon name="truck" /> ارسال به سراسر کشور
              </li>
              <li>
                <Icon name="shield" /> ضمانت اصالت و گارانتی
              </li>
              <li>
                <Icon name="doc" /> صدور پیش‌فاکتور رسمی
              </li>
            </ul>
          </div>
          <div className="st-catnav" role="group" aria-label="دسته‌بندی‌ها">
            <button className="st-catnav__item" aria-pressed={!f.cat} onClick={() => pickCat(null)}>
              همه
            </button>
            {categories.map((c) => (
              <button key={c.id} className="st-catnav__item" aria-pressed={f.cat === c.id} onClick={() => pickCat(c.id)}>
                {c.short}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="st-wrap st-shop">
        <aside className="st-shop__side" aria-label="فیلترها">
          {filterPanel}
        </aside>

        <section className="st-shop__main" aria-label="فهرست محصولات">
          <div className="st-shopbar">
            <label className="st-search">
              <Icon name="search" />
              <span className="sr-only">جستجو در محصولات</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نام، مدل یا کد کالا" type="search" enterKeyHint="search" />
              {q && (
                <button type="button" className="st-search__clear" onClick={() => setQ("")} aria-label="پاک کردن جستجو">
                  <Icon name="close" size={16} />
                </button>
              )}
            </label>
            <button className="st-btn st-btn--outline st-filterbtn" onClick={() => setSheet(true)} aria-haspopup="dialog">
              <Icon name="filter" /> فیلترها {activeCount > 0 && <span className="st-filterbtn__n num">{faDigits(activeCount)}</span>}
            </button>
            <label className="st-sort">
              <Icon name="sort" size={16} />
              <span className="sr-only">مرتب‌سازی</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortId)}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {current && (
            <div className="st-subnav" role="group" aria-label={`زیردسته‌های ${current.short}`}>
              {current.subs.map((s) => (
                <button key={s.id} className="st-chip" aria-pressed={f.sub === s.id} onClick={() => pickCat(current.id, f.sub === s.id ? null : s.id)}>
                  {s.name}
                </button>
              ))}
            </div>
          )}

          <p className="st-count" aria-live="polite">
            <span className="num">{faDigits(list.length)}</span> محصول
            {q && <> برای «{q}»</>}
          </p>

          {list.length ? (
            <div className="st-grid">
              {list.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          ) : (
            <div className="st-empty">
              <Icon name="search" size={28} />
              <p>محصولی با این مشخصات پیدا نشد.</p>
              <button className="st-btn st-btn--outline" onClick={reset}>
                نمایش همه محصولات
              </button>
            </div>
          )}

          {SAMPLE_CATALOGUE && <p className="st-sample">قیمت‌ها، موجودی و مشخصات در این پیش‌نمایش نمونه هستند و پس از دریافت اطلاعات رسمی آبنوس جایگزین می‌شوند.</p>}
        </section>
      </div>

      <section className="st-wrap">
        <div className="st-cta">
          <div>
            <h2 className="st-h2">به سیستم سفارشی نیاز دارید؟</h2>
            <p className="st-muted">آنالیز آب ورودی و میزان مصرف را بفرستید؛ کارشناسان فنی ترکیب مناسب تجهیزات و پیش‌فاکتور را آماده می‌کنند.</p>
          </div>
          <div className="st-cta__actions">
            <button className="st-btn st-btn--primary" onClick={() => openInquiry({ kind: "consult" })}>
              درخواست مشاوره فنی
            </button>
            <button className="st-btn st-btn--outline" onClick={() => push("/#contact")}>
              تماس با ما
            </button>
          </div>
        </div>
      </section>

      {sheet && (
        <div className="st-sheet" role="dialog" aria-modal="true" aria-label="فیلترها">
          <div className="st-sheet__backdrop" onClick={() => setSheet(false)} />
          <div className="st-sheet__panel">
            <div className="st-sheet__head">
              <strong>فیلترها</strong>
              <button className="st-iconbtn" onClick={() => setSheet(false)} aria-label="بستن">
                <Icon name="close" />
              </button>
            </div>
            <div className="st-sheet__body">{filterPanel}</div>
            <div className="st-sheet__foot">
              <button className="st-btn st-btn--primary st-btn--block" onClick={() => setSheet(false)}>
                نمایش {faDigits(list.length)} محصول
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
