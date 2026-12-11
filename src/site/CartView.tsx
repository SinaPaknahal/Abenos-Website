"use client";

import { useCatalogue } from "@/site/catalogue";
import { useSiteLanguage } from "@/lib/site-language";
import { useEffect } from "react";
/**
 * Store: cart page. Quantity changes, removal, order summary (subtotal, discount,
 * shipping, VAT). Part of the shared store design system (styles/store.css).
 */
import { SAMPLE_CATALOGUE } from "@/content/products";
import { ProductCard, ProductVisual, StockBadge } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { useCart, cartTotals, FREE_SHIPPING_FROM, VAT_RATE } from "@/store/cart";
import { useAccount } from "@/store/account";
import { QtyStepper } from "./ProductView";
import { useStoreSalesOpen } from "./StoreSettingsProvider";

export function Rial({ value }: { value: number }) {
  const { t, number } = useSiteLanguage();
  return <><span className="num">{number(Math.round(value * 10))}</span> <small>{t("ریال")}</small></>;
}

export function StoreCrumbs({ here }: { here: string }) {
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  return (
    <nav className="st-crumbs" aria-label={t("مسیر صفحه")}>
      <NavLink to="/">{t("خانه")}</NavLink>
      <Icon name="chevron" size={14} aria-hidden="true" />
      <NavLink to="/products">{t("فروشگاه")}</NavLink>
      <Icon name="chevron" size={14} aria-hidden="true" />
      <span aria-current="page">{t(here)}</span>
    </nav>
  );
}

export function CartView() {
  const featuredProducts = useCatalogue().filter((product) => product.featured);
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  const cart = useCart();
  const account = useAccount();
  const salesClosed = !useStoreSalesOpen();
  const { push, replace } = useNav();
  const totals = cartTotals(cart.subtotal);
  const toFree = Math.max(0, FREE_SHIPPING_FROM - cart.subtotal);

  useEffect(() => {
    if (account.ready && !account.user) replace("/login?next=%2Fcart");
  }, [account.ready, account.user, replace]);

  if (!account.ready || !account.user || !cart.ready) return <div className="store st-page" aria-busy="true" />;

  if (!cart.items.length)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow">
          <StoreCrumbs here={t("سبد خرید")} />
          <div className="st-empty st-empty--page">
            <span className="st-empty__icon">
              <Icon name="cart" size={28} />
            </span>
            <h1 className="st-h2">{t("سبد خرید شما خالی است")}</h1>
            <p>{t("محصولات مورد نیاز را از فروشگاه انتخاب کنید یا برای سیستم سفارشی مشاوره بگیرید.")}</p>
            <NavLink to="/products" className="st-btn st-btn--primary">{t("رفتن به فروشگاه")}</NavLink>
          </div>
          <section className="st-related" aria-labelledby="cart-sug">
            <div className="st-section-head">
              <h2 id="cart-sug" className="st-h2">{t("پرفروش‌ترین‌ها")}</h2>
            </div>
            <div className="st-grid st-grid--4">
              {featuredProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        </div>
      </div>
    );

  return (
    <div className="store st-page">
      <div className="st-wrap st-flow">
        <StoreCrumbs here={t("سبد خرید")} />
        <div className="st-pagehead">
          <h1 className="st-title st-title--sm">{t("سبد خرید")}</h1>
          <span className="st-muted">
            <span className="num">{faDigits(cart.count)}</span>{" " + t("کالا")}</span>
        </div>

        <div className="st-checkout">
          <section className="st-lines" aria-label={t("کالاهای سبد")}>
            {cart.items.map((i) => {
              const href = `/products/${i.product.slug}`;
              return (
                <article key={i.slug} className="st-line">
                  <NavLink to={href} className="st-line__media" tabIndex={-1} aria-hidden="true">
                    <ProductVisual product={i.product} size="sm" />
                  </NavLink>
                  <div className="st-line__info">
                    <h2 className="st-line__name">
                      <NavLink to={href}>{t(i.product.name)}</NavLink>
                    </h2>
                    <div className="st-line__meta">
                      <span className="latin">{t(i.product.sku)}</span>
                      <StockBadge product={i.product} />
                    </div>
                    {!salesClosed && <span className="st-line__unit st-muted st-small">
                      {i.product.priceFrom ? t("قیمت پایه هر عدد: ") : t("قیمت واحد: ")}
                      <Rial value={i.product.price} />
                    </span>}
                  </div>
                  <div className="st-line__qty">
                    <QtyStepper value={i.qty} onChange={(n) => cart.setQty(i.slug, n)} label={t("تعداد {{0}}", t(i.product.name))} />
                    <button type="button" className="st-line__remove" onClick={() => cart.remove(i.slug)} aria-label={t("حذف {{0}} از سبد", t(i.product.name))}>
                      <Icon name="trash" size={16} /> <span>{t("حذف")}</span>
                    </button>
                  </div>
                  {!salesClosed && <div className="st-line__total">
                    {i.product.oldPrice && <s className="num">{faNumber(i.product.oldPrice * i.qty * 10)}</s>}
                    <strong><Rial value={i.total} /></strong>
                  </div>}
                </article>
              );
            })}
            <div className="st-lines__foot">
              <NavLink to="/products" className="st-link">
                <Icon name="arrow" size={16} className="arrow arrow--back" />{" " + t("ادامه خرید")}</NavLink>
              <button type="button" className="st-link st-link--muted" onClick={cart.clear}>{t("خالی کردن سبد")}</button>
            </div>
          </section>

          <aside className="st-sumcard" aria-label={t("خلاصه سفارش")}>
            <h2 className="st-h3">{t("خلاصه سفارش")}</h2>
            {salesClosed ? <p className="st-note st-note--block" role="status">{t("فروش آنلاین موقتاً متوقف است.")}</p> : <>
            {toFree > 0 ? (
              <div className="st-progress">
                <span>
                  <Rial value={toFree} />{" " + t("تا ارسال رایگان")}</span>
                <i style={{ ["--p" as string]: Math.min(1, cart.subtotal / FREE_SHIPPING_FROM) }} aria-hidden="true" />
              </div>
            ) : (
              <p className="st-progress st-progress--done">
                <Icon name="truck" size={16} />{" " + t("ارسال این سفارش رایگان است.")}</p>
            )}
            <SummaryRows subtotal={totals.subtotal} savings={cart.savings} shipping={totals.shipping} vat={totals.vat} total={totals.total} />
            {cart.hasQuoteItems && (
              <p className="st-note st-note--block">{t("برخی اقلام قیمت پایه دارند. پس از ثبت، کارشناس فنی آنالیز آب را بررسی و پیش‌فاکتور نهایی را ارسال می‌کند.")}</p>
            )}
            <button className="st-btn st-btn--primary st-btn--block st-btn--lg" onClick={() => push("/checkout")}>{t("ادامه و ثبت سفارش")}</button>
            </>}
            <ul className="st-buybox__notes">
              <li>
                <Icon name="lock" size={16} />{" " + t("پرداخت امن یا صدور پیش‌فاکتور برای سازمان‌ها")}</li>
              <li>
                <Icon name="shield" size={16} />{" " + t("ضمانت اصالت و گارانتی کالا")}</li>
            </ul>
          </aside>
        </div>
        {!salesClosed && SAMPLE_CATALOGUE && <p className="st-sample">{t("قیمت‌ها و هزینه ارسال در این پیش‌نمایش نمونه هستند.")}</p>}
      </div>
    </div>
  );
}

export function SummaryRows({ subtotal, savings = 0, shipping, vat, total, hideFreeShipping = false, taxPercent = VAT_RATE * 100 }: { subtotal: number; savings?: number; shipping: number; vat: number; total: number; hideFreeShipping?: boolean; taxPercent?: number }) {
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  return (
    <dl className="st-sumrows">
      <div>
        <dt>{t("جمع کالاها")}</dt>
        <dd><Rial value={subtotal + savings} /></dd>
      </div>
      {savings > 0 && (
        <div className="st-sumrows__save">
          <dt>{t("تخفیف")}</dt>
          <dd>
            − <Rial value={savings} />
          </dd>
        </div>
      )}
      {(!hideFreeShipping || shipping > 0) && <div>
        <dt>{t("هزینه ارسال")}</dt>
        <dd>{shipping ? <Rial value={shipping} /> : <span className="st-free">{t("رایگان")}</span>}</dd>
      </div>}
      <div>
        <dt>{t("مالیات بر ارزش افزوده (٪")}{faDigits(taxPercent)})</dt>
        <dd><Rial value={vat} /></dd>
      </div>
      <div className="st-sumrows__total">
        <dt>{t("مبلغ قابل پرداخت")}</dt>
        <dd><Rial value={total} /></dd>
      </div>
    </dl>
  );
}
