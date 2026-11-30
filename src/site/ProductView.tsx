"use client";
/**
 * Store: product detail page. Part of the shared store design system — identical
 * under every template (styles/store.css, scoped to `.store`).
 */
import { useState } from "react";
import { getProduct, getCategory, getSub, products, SAMPLE_CATALOGUE } from "@/content/products";
import { AddToCart, Price, ProductCard, ProductVisual, StockBadge } from "@/components/ProductCard";
import { useSiteUI } from "@/components/overlays";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { faDigits, faNumber } from "@/lib/format";
import { useCart, MAX_QTY } from "@/store/cart";

const VIEWS = ["نمای کلی", "نمای جانبی", "جزئیات اتصالات", "پلاک مشخصات"];
const TABS = [
  { id: "desc", label: "معرفی" },
  { id: "specs", label: "مشخصات فنی" },
  { id: "apps", label: "کاربردها" },
  { id: "ship", label: "ارسال و گارانتی" },
] as const;

export function QtyStepper({ value, onChange, label = "تعداد" }: { value: number; onChange: (n: number) => void; label?: string }) {
  return (
    <div className="st-qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="افزایش تعداد">
        <Icon name="plus" size={16} />
      </button>
      <input
        inputMode="numeric"
        value={faDigits(value)}
        aria-label={label}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))), 10);
          if (!Number.isNaN(n)) onChange(Math.max(1, Math.min(MAX_QTY, n)));
        }}
      />
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="کاهش تعداد">
        <Icon name="minus" size={16} />
      </button>
    </div>
  );
}

export function ProductView({ slug }: { slug: string }) {
  const p = getProduct(slug);
  const { openInquiry } = useSiteUI();
  const { push } = useNav();
  const cart = useCart();
  const [view, setView] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("desc");

  if (!p)
    return (
      <div className="store st-page">
        <div className="st-wrap st-empty st-empty--page">
          <h1 className="st-title">محصول پیدا نشد</h1>
          <p className="st-lead">ممکن است نشانی تغییر کرده باشد.</p>
          <NavLink to="/products" className="st-btn st-btn--primary">
            بازگشت به فروشگاه
          </NavLink>
        </div>
      </div>
    );

  const cat = getCategory(p.category);
  const sub = getSub(p.category, p.sub);
  const related = p.related.map((r) => products.find((x) => x.slug === r)).filter((x): x is NonNullable<typeof x> => !!x);
  const buyNow = () => {
    cart.add(p.slug, qty);
    cart.dismissFlash();
    push("/cart");
  };

  return (
    <div className="store st-page">
      <article className="st-pdp">
        <div className="st-wrap">
          <nav className="st-crumbs" aria-label="مسیر صفحه">
            <NavLink to="/">خانه</NavLink>
            <Icon name="chevron" size={14} aria-hidden="true" />
            <NavLink to="/products">فروشگاه</NavLink>
            <Icon name="chevron" size={14} aria-hidden="true" />
            <NavLink to={`/products?cat=${cat.id}`}>{cat.short}</NavLink>
            {sub && (
              <>
                <Icon name="chevron" size={14} aria-hidden="true" />
                <NavLink to={`/products?cat=${cat.id}&sub=${sub.id}`}>{sub.name}</NavLink>
              </>
            )}
            <Icon name="chevron" size={14} aria-hidden="true" />
            <span aria-current="page">{p.name}</span>
          </nav>

          <div className="st-pdp__top">
            <div className="st-gallery">
              <div className="st-gallery__main">
                <ProductVisual product={p} size="lg" view={view} />
                {p.oldPrice && <span className="st-card__sale">حراج</span>}
                <span className="st-gallery__count num" aria-hidden="true">
                  {faDigits(view + 1)} / {faDigits(VIEWS.length)}
                </span>
              </div>
              <div className="st-gallery__thumbs" role="tablist" aria-label="تصاویر محصول">
                {VIEWS.map((v, i) => (
                  <button key={v} role="tab" aria-selected={view === i} aria-label={v} onClick={() => setView(i)}>
                    <ProductVisual product={p} size="sm" view={i} />
                    <span>{v}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="st-summary">
              <div className="st-summary__tags">
                <NavLink to={`/products?cat=${cat.id}${sub ? `&sub=${sub.id}` : ""}`} className="st-pill">
                  {sub?.name ?? cat.name}
                </NavLink>
                <span className="st-summary__sku">
                  کد کالا: <span className="latin">{p.sku}</span>
                </span>
              </div>
              <h1 className="st-title st-title--pdp">{p.name}</h1>
              <span className="latin st-summary__latin">{p.latin}</span>
              <p className="st-lead">{p.summary}</p>

              <ul className="st-checks">
                {p.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" size={16} /> {f}
                  </li>
                ))}
              </ul>

              <div className="st-buybox">
                <div className="st-buybox__head">
                  <StockBadge product={p} />
                  {p.lead && (
                    <span className="st-muted st-small">
                      <Icon name="truck" size={16} /> {p.lead}
                    </span>
                  )}
                </div>
                <div className="st-buybox__price">
                  <Price product={p} size="lg" />
                  {p.unit && <span className="st-muted st-small">قیمت هر {p.unit}</span>}
                </div>
                {p.priceFrom && (
                  <p className="st-note st-note--block">
                    قیمت پایه است؛ مبلغ نهایی پس از بررسی آنالیز آب و پیکربندی در پیش‌فاکتور اعلام می‌شود.
                  </p>
                )}
                <div className="st-buybox__row">
                  <QtyStepper value={qty} onChange={setQty} />
                  <AddToCart product={p} qty={qty} block />
                </div>
                <div className="st-buybox__actions">
                  <button className="st-btn st-btn--outline st-btn--block" onClick={buyNow}>
                    خرید سریع
                  </button>
                  <button className="st-btn st-btn--outline st-btn--block" onClick={() => openInquiry({ product: p.slug, kind: "tech" })}>
                    <Icon name="doc" /> دریافت کاتالوگ فنی
                  </button>
                </div>
                <ul className="st-buybox__notes">
                  <li>
                    <Icon name="shield" size={16} /> {p.warranty ? `گارانتی ${p.warranty}` : "ضمانت اصالت کالا"}
                  </li>
                  <li>
                    <Icon name="doc" size={16} /> صدور فاکتور رسمی و پیش‌فاکتور
                  </li>
                  <li>
                    <Icon name="phone" size={16} /> مشاوره فنی پیش از خرید
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="st-tabs-wrap">
            <div className="st-ptabs" role="tablist" aria-label="اطلاعات محصول">
              {TABS.map((t) => (
                <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => setTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="st-ptabs__panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
              {tab === "desc" && (
                <div className="st-pdp__body">
                  <div className="st-prose">
                    {p.description.map((d) => (
                      <p key={d}>{d}</p>
                    ))}
                  </div>
                  <SpecCard p={p} compact />
                </div>
              )}
              {tab === "specs" && <SpecCard p={p} />}
              {tab === "apps" && (
                <ul className="st-tags st-tags--lg">
                  {p.applications.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              )}
              {tab === "ship" && (
                <ul className="st-info-grid">
                  <li>
                    <Icon name="truck" />
                    <strong>ارسال</strong>
                    <span>{p.lead ?? "ارسال پس از تأیید سفارش"}؛ ارسال باربری یا تحویل در محل برای تجهیزات حجیم.</span>
                  </li>
                  <li>
                    <Icon name="shield" />
                    <strong>گارانتی</strong>
                    <span>{p.warranty ? `${p.warranty} گارانتی و خدمات پس از فروش.` : "ضمانت اصالت و سلامت کالا هنگام تحویل."}</span>
                  </li>
                  <li>
                    <Icon name="doc" />
                    <strong>فاکتور</strong>
                    <span>صدور پیش‌فاکتور و فاکتور رسمی برای شرکت‌ها و سازمان‌ها.</span>
                  </li>
                </ul>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <section className="st-related" aria-labelledby="pdp-rel">
              <div className="st-section-head">
                <h2 id="pdp-rel" className="st-h2">محصولات مرتبط</h2>
                <NavLink to="/products" className="st-link">
                  همه محصولات <Icon name="arrow" size={16} className="arrow" />
                </NavLink>
              </div>
              <div className="st-grid st-grid--4">
                {related.slice(0, 4).map((r) => (
                  <ProductCard key={r.slug} product={r} />
                ))}
              </div>
            </section>
          )}
          {SAMPLE_CATALOGUE && <p className="st-sample">قیمت، موجودی و مشخصات این صفحه نمونه هستند.</p>}
        </div>
      </article>

      {/* mobile: keep the primary action within thumb reach */}
      <div className="st-stickybar" role="region" aria-label="خرید سریع">
        <div>
          <span className="st-muted st-small">{p.priceFrom ? "قیمت از" : "قیمت"}</span>
          <strong className="num">{faNumber(p.price)} <small>تومان</small></strong>
        </div>
        <AddToCart product={p} qty={qty} />
      </div>
    </div>
  );
}

function SpecCard({ p, compact = false }: { p: NonNullable<ReturnType<typeof getProduct>>; compact?: boolean }) {
  const rows = compact ? p.specs.slice(0, 5) : p.specs;
  return (
    <section className="st-block st-block--card" aria-label="مشخصات فنی">
      <div className="st-block__head">
        <h2 className="st-h3">{compact ? "مشخصات کلیدی" : "مشخصات فنی"}</h2>
        {SAMPLE_CATALOGUE && <span className="st-note">مقادیر نمونه</span>}
      </div>
      <table className="st-specs">
        <tbody>
          {rows.map((s) => (
            <tr key={s.label}>
              <th scope="row">
                {s.label}
                {s.unit && <span className="st-specs__unit latin">{s.unit}</span>}
              </th>
              <td>{s.value ?? <span className="st-specs__pending">تکمیل پس از تأیید فنی</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="st-muted st-small">مشخصات نهایی هر دستگاه بر اساس آنالیز آب ورودی و ظرفیت مورد نیاز تعیین می‌شود.</p>
    </section>
  );
}
