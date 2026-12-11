"use client";

import { useTaxonomy } from "@/site/taxonomy";
import { useStoreSalesOpen } from "./StoreSettingsProvider";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Store: product detail page. Part of the shared store design system — identical
 * under every template (styles/store.css, scoped to `.store`).
 */
import { useState } from "react";
import { getProduct, SAMPLE_CATALOGUE } from "@/content/products";
import { AddToCart, Price, ProductCard, ProductVisual, StockBadge } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { MAX_QTY } from "@/store/cart";

const VIEWS = ["نمای کلی", "نمای جانبی", "جزئیات اتصالات", "پلاک مشخصات"];
const TABS = [
  { id: "desc", label: "معرفی" },
  { id: "specs", label: "مشخصات فنی" },
  { id: "apps", label: "کاربردها" },
  { id: "ship", label: "ارسال و گارانتی" },
] as const;

export function QtyStepper({ value, onChange, label = "تعداد" }: { value: number; onChange: (n: number) => void; label?: string }) {
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  return (
    <div className="st-qty" role="group" aria-label={t(label)}>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={t("افزایش تعداد")}>
        <Icon name="plus" size={16} />
      </button>
      <input
        inputMode="numeric"
        value={faDigits(value)}
        aria-label={t(label)}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))), 10);
          if (!Number.isNaN(n)) onChange(Math.max(1, Math.min(MAX_QTY, n)));
        }}
      />
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={t("کاهش تعداد")}>
        <Icon name="minus" size={16} />
      </button>
    </div>
  );
}

import { useCatalogue } from "./catalogue";

export function ProductView({ slug }: { slug: string }) {
  const categories = useTaxonomy();
  const salesClosed = !useStoreSalesOpen();
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  const translateTab = t;
  const products = useCatalogue();
  const p = products.find((entry) => entry.slug === slug);
  const [view, setView] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("desc");

  if (!p)
    return (
      <div className="store st-page">
        <div className="st-wrap st-empty st-empty--page">
          <h1 className="st-title">{t("محصول پیدا نشد")}</h1>
          <p className="st-lead">{t("ممکن است نشانی تغییر کرده باشد.")}</p>
          <NavLink to="/products" className="st-btn st-btn--primary">{t("بازگشت به فروشگاه")}</NavLink>
        </div>
      </div>
    );

  const cat = categories.find(({ id }) => id === p.category) ?? { id: p.category, name: p.category, short: p.category, subs: [] };
  const sub = cat.subs.find(({ id }) => id === p.sub);
  const preferred = p.related.flatMap((slug) => products.filter((item) => item.slug === slug && slug !== p.slug));
  const alternatives = products.filter((item) => item.slug !== p.slug && item.category === p.category)
    .sort((a, b) => Number(b.sub === p.sub) - Number(a.sub === p.sub));
  const related = [...new Map([...preferred, ...alternatives].map((item) => [item.slug, item])).values()];

  return (
    <div className="store st-page">
      <article className="st-pdp">
        <div className="st-wrap">
          <nav className="st-crumbs" aria-label={t("مسیر صفحه")}>
            <NavLink to="/">{t("خانه")}</NavLink>
            <Icon name="chevron" size={14} aria-hidden="true" />
            <NavLink to="/products">{t("فروشگاه")}</NavLink>
            <Icon name="chevron" size={14} aria-hidden="true" />
            <NavLink to={`/products?cat=${cat.id}`}>{t(cat.short)}</NavLink>
            {sub && (
              <>
                <Icon name="chevron" size={14} aria-hidden="true" />
                <NavLink to={`/products?cat=${cat.id}&sub=${sub.id}`}>{t(sub.name)}</NavLink>
              </>
            )}
            <Icon name="chevron" size={14} aria-hidden="true" />
            <span aria-current="page">{t(p.name)}</span>
          </nav>

          <div className="st-pdp__top">
            <div className="st-gallery">
              <div className="st-gallery__main">
                <ProductVisual product={p} size="lg" view={view} />
                {p.oldPrice && <span className="st-card__sale">{t("حراج")}</span>}
                <span className="st-gallery__count num" aria-hidden="true">
                  {faDigits(view + 1)} / {faDigits(VIEWS.length)}
                </span>
              </div>
              <div className="st-gallery__thumbs" role="tablist" aria-label={t("تصاویر محصول")}>
                {VIEWS.map((v, i) => (
                  <button key={v} role="tab" aria-selected={view === i} aria-label={t(v)} onClick={() => setView(i)}>
                    <ProductVisual product={p} size="sm" view={i} />
                    <span>{t(v)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="st-summary">
              <div className="st-summary__tags">
                <NavLink to={`/products?cat=${cat.id}${sub ? `&sub=${sub.id}` : ""}`} className="st-pill">
                  {t(sub?.name ?? cat.name)}
                </NavLink>
                <span className="st-summary__sku">{t("کد کالا:") + " "}<span className="latin">{t(p.sku)}</span>
                </span>
              </div>
              <h1 className="st-title st-title--pdp">{t(p.name)}</h1>
              <span className="latin st-summary__latin">{t(p.latin)}</span>
              <p className="st-lead">{t(p.summary)}</p>

              <ul className="st-checks">
                {p.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" size={16} /> {t(f)}
                  </li>
                ))}
              </ul>

              <div className="st-buybox">
                <div className="st-buybox__head">
                  <StockBadge product={p} />
                  {p.lead && (
                    <span className="st-muted st-small">
                      <Icon name="truck" size={16} /> {t(p.lead)}
                    </span>
                  )}
                </div>
                <div className="st-buybox__price">
                  <Price product={p} size="lg" />
                  {p.unit && <span className="st-muted st-small">{t("قیمت هر") + " "}{t(p.unit)}</span>}
                </div>
                {!salesClosed && p.priceFrom && (
                  <p className="st-note st-note--block">{t("قیمت پایه است؛ مبلغ نهایی پس از بررسی آنالیز آب و پیکربندی در پیش‌فاکتور اعلام می‌شود.")}</p>
                )}
                {!salesClosed && <div className="st-buybox__row">
                  {p.price > 0 && <QtyStepper value={qty} onChange={setQty} />}
                  <AddToCart product={p} qty={qty} block />
                </div>}
                <ul className="st-buybox__notes">
                  <li>
                    <Icon name="shield" size={16} /> {p.warranty ? t("گارانتی {{0}}", t(p.warranty)) : t("ضمانت اصالت کالا")}
                  </li>
                  <li>
                    <Icon name="doc" size={16} />{" " + t("صدور فاکتور رسمی و پیش‌فاکتور")}</li>
                  <li>
                    <Icon name="phone" size={16} />{" " + t("مشاوره فنی پیش از خرید")}</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="st-tabs-wrap">
            <div className="st-ptabs" role="tablist" aria-label={t("اطلاعات محصول")}>
              {TABS.map((t) => (
                <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => setTab(t.id)}>
                  {translateTab(t.label)}
                </button>
              ))}
            </div>
            <div className="st-ptabs__panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
              {tab === "desc" && (
                <div className="st-pdp__body">
                  <div className="st-prose">
                    {p.description.map((d) => (
                      <p key={d}>{t(d)}</p>
                    ))}
                  </div>
                  <SpecCard p={p} compact />
                </div>
              )}
              {tab === "specs" && <SpecCard p={p} />}
              {tab === "apps" && (
                <ul className="st-tags st-tags--lg">
                  {p.applications.map((a) => (
                    <li key={a}>{t(a)}</li>
                  ))}
                </ul>
              )}
              {tab === "ship" && (
                <ul className="st-info-grid">
                  <li>
                    <Icon name="truck" />
                    <strong>{t("ارسال")}</strong>
                    <span>{t(p.lead ?? "ارسال پس از تأیید سفارش")}{t("؛ ارسال باربری یا تحویل در محل برای تجهیزات حجیم.")}</span>
                  </li>
                  <li>
                    <Icon name="shield" />
                    <strong>{t("گارانتی")}</strong>
                    <span>{p.warranty ? t("{{0}} گارانتی و خدمات پس از فروش.", t(p.warranty)) : t("ضمانت اصالت و سلامت کالا هنگام تحویل.")}</span>
                  </li>
                  <li>
                    <Icon name="doc" />
                    <strong>{t("فاکتور")}</strong>
                    <span>{t("صدور پیش‌فاکتور و فاکتور رسمی برای شرکت‌ها و سازمان‌ها.")}</span>
                  </li>
                </ul>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <section className="st-related" aria-labelledby="pdp-rel">
              <div className="st-section-head">
                <h2 id="pdp-rel" className="st-h2">{t("محصولات مرتبط")}</h2>
                <NavLink to="/products" className="st-link">{t("همه محصولات") + " "}<Icon name="arrow" size={16} className="arrow" />
                </NavLink>
              </div>
              <div className="st-grid st-grid--4">
                {related.slice(0, 4).map((r) => (
                  <ProductCard key={r.slug} product={r} />
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      {/* mobile: keep the primary action within thumb reach */}
      {!salesClosed && p.price > 0 && <div className="st-stickybar" role="region" aria-label={t("افزودن به سبد خرید")}>
        <div>
          <span className="st-muted st-small">{p.priceFrom ? t("قیمت از") : t("قیمت")}</span>
          <strong className="num">{faNumber(p.price * 10)} <small>{t("ریال")}</small></strong>
        </div>
        <AddToCart product={p} qty={qty} />
      </div>}
    </div>
  );
}

function SpecCard({ p, compact = false }: { p: NonNullable<ReturnType<typeof getProduct>>; compact?: boolean }) {
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  const rows = compact ? p.specs.slice(0, 5) : p.specs;
  return (
    <section className="st-block st-block--card" aria-label={t("مشخصات فنی")}>
      <div className="st-block__head">
        <h2 className="st-h3">{compact ? t("مشخصات کلیدی") : t("مشخصات فنی")}</h2>
        {SAMPLE_CATALOGUE && <span className="st-note">{t("مقادیر نمونه")}</span>}
      </div>
      <table className="st-specs">
        <tbody>
          {rows.map((s) => (
            <tr key={s.label}>
              <th scope="row">
                {t(s.label)}
                {s.unit && <span className="st-specs__unit latin">{t(s.unit)}</span>}
              </th>
              <td>{s.value != null ? t(s.value) : <span className="st-specs__pending">{t("تکمیل پس از تأیید فنی")}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="st-muted st-small">{t("مشخصات نهایی هر دستگاه بر اساس آنالیز آب ورودی و ظرفیت مورد نیاز تعیین می‌شود.")}</p>
    </section>
  );
}
