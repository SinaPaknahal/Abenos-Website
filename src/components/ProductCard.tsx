"use client";

import { useSiteUI } from "@/components/overlays";

import { useTaxonomy } from "@/site/taxonomy";
import { useStoreSalesOpen } from "@/site/StoreSettingsProvider";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * The one product card of the shared store design system (see styles/store.css).
 * Used by the shop, product page "related", and every landing page that shows
 * products, so the store looks identical whatever template is active.
 */
import type { Product } from "@/content/products";
import { STOCK_LABEL } from "@/content/products";
import { NavLink, useNav } from "@/lib/nav";
import { useCart } from "@/store/cart";
import { useAccount } from "@/store/account";
import { ProductArt } from "./ProductArt";
import { Icon } from "./ui";

/** Product image: real photo when supplied, otherwise the equipment illustration. */
export function ProductVisual({ product, size = "md", view = 0 }: { product: Product; size?: "sm" | "md" | "lg"; view?: number }) {
  const { t, number: faNumber } = useSiteLanguage();
  const img = product.images?.[view] ?? product.images?.[0];
  return (
    <div className={`st-visual st-visual--${size}`} data-view={view} role="img" aria-label={t(product.name)}>
      {img ? <img src={img} alt={size === "lg" ? t(product.imageAlt?.[img] || product.name) : ""} loading="lazy" decoding="async" /> : <ProductArt visual={product.visual} className="st-art" />}
    </div>
  );
}

/** Price with Persian grouping. `from` systems read "از …", struck-through old price when discounted. */
export function Price({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const { t, number: faNumber } = useSiteLanguage();
  const salesClosed = !useStoreSalesOpen();
  if (salesClosed) return <span className="st-muted st-small">{t("فروش آنلاین موقتاً متوقف است.")}</span>;
  if (product.price <= 0) return <span className="st-muted">{t("استعلام قیمت")}</span>;
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  return (
    <div className={`st-price st-price--${size}`}>
      {product.oldPrice && (
        <span className="st-price__old">
          <s>{faNumber(product.oldPrice * 10)}</s>
          <span className="st-price__off">٪{faNumber(off)}</span>
        </span>
      )}
      <span className="st-price__now">
        {product.priceFrom && <small>{t("از")}</small>}
        <b>{faNumber(product.price * 10)}</b>
        <small>{t("ریال")}</small>
      </span>
    </div>
  );
}

export function StockBadge({ product }: { product: Product }) {
  const { t, number: faNumber } = useSiteLanguage();
  return (
    <span className={`st-stock st-stock--${product.availableQuantity === 0 ? "zero" : product.stock}`}>
      <i aria-hidden="true" />
      {t(product.availableQuantity === 0 ? "ناموجود" : STOCK_LABEL[product.stock])}
    </span>
  );
}

export function AddToCart({ product, qty = 1, block = false, compact = false }: { product: Product; qty?: number; block?: boolean; compact?: boolean }) {
  const { t, number: faNumber } = useSiteLanguage();
  const cart = useCart();
  const { ready, user } = useAccount();
  const { path, push } = useNav();
  const salesClosed = !useStoreSalesOpen();
  const { openInquiry } = useSiteUI();
  const inCart = cart.qtyOf(product.slug);
  if (!salesClosed && product.price <= 0) return <button type="button" className="st-btn st-btn--outline" onClick={() => openInquiry({ kind: "quote", product: product.slug })}>{t("استعلام قیمت")}</button>;
  const unavailable = product.availableQuantity === 0;
  return (
    <button
      type="button"
      className={`st-btn st-btn--primary st-addbtn${block ? " st-btn--block" : ""}${compact ? " st-addbtn--compact" : ""}`}
      data-in-cart={inCart > 0 || undefined}
      disabled={!ready || !cart.ready || unavailable || salesClosed}
      onClick={() => {
        if (!user) {
          push(`/login?next=${encodeURIComponent(path)}`);
          return;
        }
        cart.add(product.slug, qty);
      }}
      aria-label={compact ? unavailable ? t("ناموجود") : t("افزودن {{0}} به سبد خرید", t(product.name)) : t(undefined)}
    >
      <Icon name="cart" size={18} />
      {!compact && <span>{unavailable ? t("ناموجود") : inCart > 0 ? t("افزودن دوباره") : t("افزودن به سبد")}</span>}
      {compact && inCart > 0 && <span className="st-addbtn__n num">{faNumber(inCart)}</span>}
    </button>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  const { t, number: faNumber } = useSiteLanguage();
  const cat = useTaxonomy().find(({ id }) => id === p.category);
  const sub = cat?.subs.find(({ id }) => id === p.sub);
  const href = `/products/${p.slug}`;
  return (
    <article className="st-card">
      <NavLink to={href} className="st-card__media" tabIndex={-1} aria-hidden="true">
        <ProductVisual product={p} />
        <span className="st-card__badge">{t(sub?.name ?? cat?.short ?? p.category)}</span>
        {p.oldPrice && <span className="st-card__sale">{t("حراج")}</span>}
      </NavLink>
      <div className="st-card__body">
        <div className="st-card__meta">
          <StockBadge product={p} />
          <span className="st-card__sku latin">{t(p.sku)}</span>
        </div>
        <h3 className="st-card__name">
          <NavLink to={href}>{t(p.name)}</NavLink>
        </h3>
        <p className="st-card__sum">{t(p.summary)}</p>
      </div>
      <div className="st-card__foot">
        <Price product={p} />
        <AddToCart product={p} compact />
      </div>
    </article>
  );
}

/** Store grid wrapper — use for any list of product cards. */
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="store st-grid">
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
