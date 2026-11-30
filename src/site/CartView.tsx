"use client";
/**
 * Store: cart page. Quantity changes, removal, order summary (subtotal, discount,
 * shipping, VAT). Part of the shared store design system (styles/store.css).
 */
import { featuredProducts, SAMPLE_CATALOGUE } from "@/content/products";
import { ProductCard, ProductVisual, StockBadge } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { faDigits, faNumber } from "@/lib/format";
import { useCart, cartTotals, FREE_SHIPPING_FROM, VAT_RATE } from "@/store/cart";
import { QtyStepper } from "./ProductView";

export const toman = (n: number) => (
  <>
    <span className="num">{faNumber(n)}</span> <small>تومان</small>
  </>
);

export function StoreCrumbs({ here }: { here: string }) {
  return (
    <nav className="st-crumbs" aria-label="مسیر صفحه">
      <NavLink to="/">خانه</NavLink>
      <Icon name="chevron" size={14} aria-hidden="true" />
      <NavLink to="/products">فروشگاه</NavLink>
      <Icon name="chevron" size={14} aria-hidden="true" />
      <span aria-current="page">{here}</span>
    </nav>
  );
}

export function CartView() {
  const cart = useCart();
  const { push } = useNav();
  const t = cartTotals(cart.subtotal);
  const toFree = Math.max(0, FREE_SHIPPING_FROM - cart.subtotal);

  if (!cart.ready) return <div className="store st-page" aria-busy="true" />;

  if (!cart.items.length)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow">
          <StoreCrumbs here="سبد خرید" />
          <div className="st-empty st-empty--page">
            <span className="st-empty__icon">
              <Icon name="cart" size={28} />
            </span>
            <h1 className="st-h2">سبد خرید شما خالی است</h1>
            <p>محصولات مورد نیاز را از فروشگاه انتخاب کنید یا برای سیستم سفارشی مشاوره بگیرید.</p>
            <NavLink to="/products" className="st-btn st-btn--primary">
              رفتن به فروشگاه
            </NavLink>
          </div>
          <section className="st-related" aria-labelledby="cart-sug">
            <div className="st-section-head">
              <h2 id="cart-sug" className="st-h2">پرفروش‌ترین‌ها</h2>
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
        <StoreCrumbs here="سبد خرید" />
        <div className="st-pagehead">
          <h1 className="st-title st-title--sm">سبد خرید</h1>
          <span className="st-muted">
            <span className="num">{faDigits(cart.count)}</span> کالا
          </span>
        </div>

        <div className="st-checkout">
          <section className="st-lines" aria-label="کالاهای سبد">
            {cart.items.map((i) => {
              const href = `/products/${i.product.slug}`;
              return (
                <article key={i.slug} className="st-line">
                  <NavLink to={href} className="st-line__media" tabIndex={-1} aria-hidden="true">
                    <ProductVisual product={i.product} size="sm" />
                  </NavLink>
                  <div className="st-line__info">
                    <h2 className="st-line__name">
                      <NavLink to={href}>{i.product.name}</NavLink>
                    </h2>
                    <div className="st-line__meta">
                      <span className="latin">{i.product.sku}</span>
                      <StockBadge product={i.product} />
                    </div>
                    <span className="st-line__unit st-muted st-small">
                      {i.product.priceFrom ? "قیمت پایه هر عدد: " : "قیمت واحد: "}
                      {toman(i.product.price)}
                    </span>
                  </div>
                  <div className="st-line__qty">
                    <QtyStepper value={i.qty} onChange={(n) => cart.setQty(i.slug, n)} label={`تعداد ${i.product.name}`} />
                    <button type="button" className="st-line__remove" onClick={() => cart.remove(i.slug)} aria-label={`حذف ${i.product.name} از سبد`}>
                      <Icon name="trash" size={16} /> <span>حذف</span>
                    </button>
                  </div>
                  <div className="st-line__total">
                    {i.product.oldPrice && <s className="num">{faNumber(i.product.oldPrice * i.qty)}</s>}
                    <strong>{toman(i.total)}</strong>
                  </div>
                </article>
              );
            })}
            <div className="st-lines__foot">
              <NavLink to="/products" className="st-link">
                <Icon name="arrow" size={16} className="arrow arrow--back" /> ادامه خرید
              </NavLink>
              <button type="button" className="st-link st-link--muted" onClick={cart.clear}>
                خالی کردن سبد
              </button>
            </div>
          </section>

          <aside className="st-sumcard" aria-label="خلاصه سفارش">
            <h2 className="st-h3">خلاصه سفارش</h2>
            {toFree > 0 ? (
              <div className="st-progress">
                <span>
                  {toman(toFree)} تا ارسال رایگان
                </span>
                <i style={{ ["--p" as string]: Math.min(1, cart.subtotal / FREE_SHIPPING_FROM) }} aria-hidden="true" />
              </div>
            ) : (
              <p className="st-progress st-progress--done">
                <Icon name="truck" size={16} /> ارسال این سفارش رایگان است.
              </p>
            )}
            <SummaryRows subtotal={t.subtotal} savings={cart.savings} shipping={t.shipping} vat={t.vat} total={t.total} />
            {cart.hasQuoteItems && (
              <p className="st-note st-note--block">
                برخی اقلام قیمت پایه دارند. پس از ثبت، کارشناس فنی آنالیز آب را بررسی و پیش‌فاکتور نهایی را ارسال می‌کند.
              </p>
            )}
            <button className="st-btn st-btn--primary st-btn--block st-btn--lg" onClick={() => push("/checkout")}>
              ادامه و ثبت سفارش
            </button>
            <ul className="st-buybox__notes">
              <li>
                <Icon name="lock" size={16} /> پرداخت امن یا صدور پیش‌فاکتور برای سازمان‌ها
              </li>
              <li>
                <Icon name="shield" size={16} /> ضمانت اصالت و گارانتی کالا
              </li>
            </ul>
          </aside>
        </div>
        {SAMPLE_CATALOGUE && <p className="st-sample">قیمت‌ها و هزینه ارسال در این پیش‌نمایش نمونه هستند.</p>}
      </div>
    </div>
  );
}

export function SummaryRows({ subtotal, savings = 0, shipping, vat, total }: { subtotal: number; savings?: number; shipping: number; vat: number; total: number }) {
  return (
    <dl className="st-sumrows">
      <div>
        <dt>جمع کالاها</dt>
        <dd>{toman(subtotal + savings)}</dd>
      </div>
      {savings > 0 && (
        <div className="st-sumrows__save">
          <dt>تخفیف</dt>
          <dd>
            − {toman(savings)}
          </dd>
        </div>
      )}
      <div>
        <dt>هزینه ارسال</dt>
        <dd>{shipping ? toman(shipping) : <span className="st-free">رایگان</span>}</dd>
      </div>
      <div>
        <dt>مالیات بر ارزش افزوده (٪{faDigits(Math.round(VAT_RATE * 100))})</dt>
        <dd>{toman(vat)}</dd>
      </div>
      <div className="st-sumrows__total">
        <dt>مبلغ قابل پرداخت</dt>
        <dd>{toman(total)}</dd>
      </div>
    </dl>
  );
}
