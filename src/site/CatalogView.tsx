"use client";

import { useTaxonomy } from "@/site/taxonomy";
import { useStoreSalesOpen } from "./StoreSettingsProvider";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Store: shop page. Categories + subcategories, search, price / availability filters
 * and sorting. Part of the shared store design system — identical under every
 * template (styles/store.css, scoped to `.store`).
 */
import { useEffect, useMemo, useState } from "react";
import { catalogueUrl, readCatalogueQuery, SAMPLE_CATALOGUE, type CategoryId, type Product } from "@/content/products";
import { ProductCard } from "@/components/ProductCard";
import { useSiteUI } from "@/components/overlays";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { normalizeFa } from "@/lib/format";

const SORTS = [
  { id: "featured", label: "پیشنهادی" },
  { id: "newest", label: "جدیدترین" },
  { id: "price-asc", label: "ارزان‌ترین" },
  { id: "price-desc", label: "گران‌ترین" },
  { id: "name", label: "نام محصول" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

const PRICE_BANDS = [
  { id: "u10", label: "تا ۱۰۰ میلیون ریال", test: (p: number) => p < 10e6 },
  { id: "10-100", label: "۱۰۰ میلیون تا ۱ میلیارد ریال", test: (p: number) => p >= 10e6 && p < 100e6 },
  { id: "100-1000", label: "۱ تا ۱۰ میلیارد ریال", test: (p: number) => p >= 100e6 && p < 1e9 },
  { id: "1000", label: "بیش از ۱۰ میلیارد ریال", test: (p: number) => p >= 1e9 },
] as const;

type Filters = { cat: CategoryId | null; sub: string | null; bands: string[]; inStock: boolean; onSale: boolean };
const EMPTY: Omit<Filters, "cat" | "sub"> = { bands: [], inStock: false, onSale: false };

const sorters: Record<SortId, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(!!b.featured) - Number(!!a.featured) || b.added - a.added,
  newest: (a, b) => b.added - a.added,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, "fa"),
};

import { useCatalogue } from "./catalogue";

export function CatalogView() {
  const categories = useTaxonomy();
  const salesClosed = !useStoreSalesOpen();
  const products = useCatalogue();
  const { t, digits: faDigits } = useSiteLanguage();
  const { path, push, replace } = useNav();
  const { openInquiry } = useSiteUI();
  const [filters, setF] = useState<Omit<Filters, "cat" | "sub">>(EMPTY);
  const f = useMemo(() => ({ ...filters, ...readCatalogueQuery(path, categories) }), [filters, path, categories]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortId>("featured");
  const activeSort = salesClosed && (sort === "price-asc" || sort === "price-desc") ? "featured" : sort;
  const [collapsedCategory, setCollapsedCategory] = useState<CategoryId | null>(null);
  const [sheet, setSheet] = useState(false);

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

  const pickCat = (cat: CategoryId | null, sub: string | null = null) => {
    setCollapsedCategory(null);
    replace(catalogueUrl(cat, sub));
  };
  const reset = () => {
    setCollapsedCategory(null);
    setF(EMPTY);
    setQ("");
    replace(catalogueUrl());
  };

  const base = useMemo(() => {
    const n = normalizeFa(q);
    return products.filter((p) => !n || normalizeFa(`${t(p.name)} ${t(p.summary)} ${p.name} ${p.latin} ${p.summary} ${p.sku}`).includes(n));
  }, [products, q, t]);
  const list = useMemo(
    () =>
      base
        .filter(
          (p) =>
            (!f.cat || p.category === f.cat) &&
            (!f.sub || p.sub === f.sub) &&
            (salesClosed || !f.bands.length || PRICE_BANDS.some((b) => f.bands.includes(b.id) && b.test(p.price))) &&
            (!f.inStock || p.stock !== "order" && p.availableQuantity !== 0) &&
            (salesClosed || !f.onSale || !!p.oldPrice)
        )
        .sort(sorters[activeSort]),
    [base, f, activeSort, salesClosed]
  );

  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [list]);
  const pageCount = Math.max(1, Math.ceil(list.length / 8));
  const currentPage = Math.min(page, pageCount);
  const current = categories.find((c) => c.id === f.cat);
  const currentSub = current?.subs.find((s) => s.id === f.sub);
  const activeCount = (f.cat ? 1 : 0) + Number(f.inStock) + (salesClosed ? 0 : f.bands.length + Number(f.onSale));

  const filterPanel = (
    <div className="st-filters">
      <section className="st-filters__group" aria-labelledby="flt-cat">
        <h2 id="flt-cat" className="st-filters__title">{t("دسته‌بندی")}</h2>
        <ul className="st-tree">
          <li>
            <button className="st-tree__item" aria-pressed={!f.cat} onClick={() => pickCat(null)}>{t("همه محصولات") + " "}<span className="num">{faDigits(base.length)}</span>
            </button>
          </li>
          {categories.map((c) => {
            const n = base.filter((p) => p.category === c.id).length;
            const selected = f.cat === c.id;
            const open = selected && collapsedCategory !== c.id;
            return (
              <li key={c.id}>
                <button className="st-tree__item" aria-pressed={selected && !f.sub} aria-expanded={c.subs.length ? open : undefined} onClick={() => {
                  if (selected) setCollapsedCategory(open ? c.id : null);
                  else pickCat(c.id);
                }}>
                  {t(c.name)} <span className="num">{faDigits(n)}</span>
                </button>
                {open && c.subs.length > 0 && (
                  <ul className="st-tree__subs">
                    {c.subs.map((s) => (
                      <li key={s.id}>
                        <button className="st-tree__sub" aria-pressed={f.sub === s.id} onClick={() => pickCat(c.id, f.sub === s.id ? null : s.id)}>
                          {t(s.name)} <span className="num">{faDigits(base.filter((p) => p.category === c.id && p.sub === s.id).length)}</span>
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
      {!salesClosed && <section className="st-filters__group" aria-labelledby="flt-price">
        <h2 id="flt-price" className="st-filters__title">{t("محدوده قیمت")}</h2>
        {PRICE_BANDS.map((b) => (
          <label key={b.id} className="st-check">
            <input
              type="checkbox"
              checked={f.bands.includes(b.id)}
              onChange={(e) => setF((cur) => ({ ...cur, bands: e.target.checked ? [...cur.bands, b.id] : cur.bands.filter((x) => x !== b.id) }))}
            />
            <span>{t(b.label)}</span>
          </label>
        ))}
      </section>}
      <section className="st-filters__group" aria-labelledby="flt-more">
        <h2 id="flt-more" className="st-filters__title">{t("وضعیت")}</h2>
        <label className="st-switch">
          <span>{t("فقط کالاهای موجود")}</span>
          <input type="checkbox" role="switch" checked={f.inStock} onChange={(e) => setF((cur) => ({ ...cur, inStock: e.target.checked }))} />
        </label>
        {!salesClosed && <label className="st-switch">
          <span>{t("فقط تخفیف‌دار")}</span>
          <input type="checkbox" role="switch" checked={f.onSale} onChange={(e) => setF((cur) => ({ ...cur, onSale: e.target.checked }))} />
        </label>}
      </section>
      {activeCount > 0 && (
        <button className="st-btn st-btn--outline st-btn--block" onClick={reset}>{t("حذف همه فیلترها")}</button>
      )}
    </div>
  );

  return (
    <div className="store st-page">
      <header className="st-hero st-hero--compact">
        <div className="st-wrap">
          <nav className="st-crumbs" aria-label={t("مسیر صفحه")}>
            <NavLink to="/">{t("خانه")}</NavLink>
            <Icon name="chevron" size={14} aria-hidden="true" />
            {current ? (
              <>
                <NavLink to="/products" onClick={(e) => (e.preventDefault(), pickCat(null))}>{t("فروشگاه")}</NavLink>
                <Icon name="chevron" size={14} aria-hidden="true" />
                {currentSub ? (
                  <>
                    <NavLink to={`/products?cat=${current.id}`} onClick={(e) => (e.preventDefault(), pickCat(current.id))}>
                      {t(current.short)}
                    </NavLink>
                    <Icon name="chevron" size={14} aria-hidden="true" />
                    <span aria-current="page">{t(currentSub.name)}</span>
                  </>
                ) : (
                  <span aria-current="page">{t(current.short)}</span>
                )}
              </>
            ) : (
              <span aria-current="page">{t("فروشگاه")}</span>
            )}
          </nav>
          <div className="st-hero__row">
            <div className="st-hero__text">
              <span className="st-eyebrow">{t("فروشگاه تجهیزات") + " "}<span className="latin">Abnoos Store</span>
              </span>
              <h1 className="st-title">{currentSub ? t(currentSub.name) : current ? t(current.name) : t("تجهیزات تصفیه و شیرین‌سازی آب")}</h1>
              <p className="st-lead">
                {current
                  ? t(current.description)
                  : t("دستگاه‌های اسمز معکوس، پیش‌تصفیه، ضدعفونی، ممبران، پمپ و قطعات مصرفی؛ با قیمت، موجودی و مشخصات فنی.")}
              </p>
            </div>
            <ul className="st-perks" aria-label={t("مزایای خرید")}>
              <li><Icon name="truck" />{t("ارسال به سراسر کشور")}</li>
              <li><Icon name="shield" />{t("ضمانت اصالت و گارانتی")}</li>
              <li><Icon name="doc" />{t("صدور پیش‌فاکتور رسمی")}</li>
            </ul>
          </div>
          <div className="st-catnav" role="group" aria-label={t("دسته‌بندی‌ها")}>
            <button className="st-catnav__item" aria-pressed={!f.cat} onClick={() => pickCat(null)}>{t("همه")}</button>
            {categories.map((c) => (
              <button key={c.id} className="st-catnav__item" aria-pressed={f.cat === c.id} onClick={() => pickCat(c.id)}>
                {t(c.name)}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="st-wrap st-shop">
        <aside className="st-shop__side" aria-label={t("فیلترها")}>
          {t(filterPanel)}
        </aside>

        <section id="catalogue-results" className="st-shop__main" aria-label={t("فهرست محصولات")}>
          <div className="st-shopbar">
            <label className="st-search">
              <Icon name="search" />
              <span className="sr-only">{t("جستجو در محصولات")}</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("جستجوی نام، مدل یا کد کالا")} type="search" enterKeyHint="search" />
              {q && (
                <button type="button" className="st-search__clear" onClick={() => setQ("")} aria-label={t("پاک کردن جستجو")}>
                  <Icon name="close" size={16} />
                </button>
              )}
            </label>
            <button className="st-btn st-btn--outline st-filterbtn" onClick={() => setSheet(true)} aria-haspopup="dialog">
              <Icon name="filter" />{" " + t("فیلترها") + " "}{activeCount > 0 && <span className="st-filterbtn__n num">{faDigits(activeCount)}</span>}
            </button>
            <label className="st-sort">
              <Icon name="sort" size={16} />
              <span className="sr-only">{t("مرتب‌سازی")}</span>
              <select value={activeSort} onChange={(e) => setSort(e.target.value as SortId)}>
                {SORTS.filter(({ id }) => !salesClosed || id !== "price-asc" && id !== "price-desc").map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s.label)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {current && (
            <div className="st-subnav" role="group" aria-label={t("زیردسته‌های {{0}}", t(current.short))}>
              {current.subs.map((s) => (
                <button key={s.id} className="st-chip" aria-pressed={f.sub === s.id} onClick={() => pickCat(current.id, f.sub === s.id ? null : s.id)}>
                  {t(s.name)}
                </button>
              ))}
            </div>
          )}

          <p className="st-count" aria-live="polite">
            <span className="num">{faDigits(list.length)}</span>{" " + t("محصول")}{q && <>{" " + t("برای «")}{t(q)}»</>}
          </p>

          {list.length ? (
            <div className="st-grid">
              {list.slice((currentPage - 1) * 8, currentPage * 8).map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          ) : (
            <div className="st-empty">
              <Icon name="search" size={28} />
              <p>{current && !products.some((p) => p.category === current.id && (!f.sub || p.sub === f.sub))
                ? t("در این دسته هنوز محصولی در فروشگاه ثبت نشده است.")
                : t("محصولی با این مشخصات پیدا نشد.")}</p>
              <button className="st-btn st-btn--outline" onClick={reset}>{t("نمایش همه محصولات")}</button>
            </div>
          )}

          {pageCount > 1 && <nav className="st-pagination" aria-label={t("صفحه‌بندی محصولات")}>
            <button type="button" className="st-btn st-btn--outline" disabled={currentPage === 1} onClick={() => {setPage(currentPage - 1); document.getElementById("catalogue-results")?.scrollIntoView();}}>{t("قبلی")}</button>
            <bdi aria-live="polite">{faDigits(currentPage)} / {faDigits(pageCount)}</bdi>
            <button type="button" className="st-btn st-btn--outline" disabled={currentPage === pageCount} onClick={() => {setPage(currentPage + 1); document.getElementById("catalogue-results")?.scrollIntoView();}}>{t("بعدی")}</button>
          </nav>}
          {SAMPLE_CATALOGUE && <p className="st-sample">{t("قیمت‌ها، موجودی و مشخصات در این پیش‌نمایش نمونه هستند و پس از دریافت اطلاعات رسمی آبنوس جایگزین می‌شوند.")}</p>}
        </section>
      </div>

      <section className="st-wrap">
        <div className="st-cta">
          <div>
            <h2 className="st-h2">{t("به سیستم سفارشی نیاز دارید؟")}</h2>
            <p className="st-muted">{t("آنالیز آب ورودی و میزان مصرف را بفرستید؛ کارشناسان فنی ترکیب مناسب تجهیزات و پیش‌فاکتور را آماده می‌کنند.")}</p>
          </div>
          <div className="st-cta__actions">
            <button className="st-btn st-btn--primary" onClick={() => openInquiry({ kind: "consult" })}>{t("درخواست مشاوره فنی")}</button>
            <button className="st-btn st-btn--outline" onClick={() => push("/contact")}>{t("تماس با ما")}</button>
          </div>
        </div>
      </section>

      {sheet && (
        <div className="st-sheet" role="dialog" aria-modal="true" aria-label={t("فیلترها")}>
          <div className="st-sheet__backdrop" onClick={() => setSheet(false)} />
          <div className="st-sheet__panel">
            <div className="st-sheet__head">
              <strong>{t("فیلترها")}</strong>
              <button className="st-iconbtn" onClick={() => setSheet(false)} aria-label={t("بستن")}>
                <Icon name="close" />
              </button>
            </div>
            <div className="st-sheet__body">{t(filterPanel)}</div>
            <div className="st-sheet__foot">
              <button className="st-btn st-btn--primary st-btn--block" onClick={() => setSheet(false)}>{t("نمایش") + " "}{faDigits(list.length)}{" " + t("محصول")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
