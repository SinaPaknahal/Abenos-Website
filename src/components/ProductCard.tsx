"use client";
/**
 * The one product card of the shared store design system (see styles/store.css).
 * Used by the shop, product page "related", and every landing page that shows
 * products, so the store looks identical whatever template is active.
 */
import type { Product } from "@/content/products";
import { getCategory, getSub, STOCK_LABEL } from "@/content/products";
import { NavLink } from "@/lib/nav";
import { faNumber } from "@/lib/format";
import { useCart } from "@/store/cart";
import { ProductArt } from "./ProductArt";
import { Icon } from "./ui";

/** Product image: real photo when supplied, otherwise the equipment illustration. */
export function ProductVisual({ product, size = "md", view = 0 }: { product: Product; size?: "sm" | "md" | "lg"; view?: number }) {
  const img = product.images?.[view] ?? product.images?.[0];
  return (
    <div className={`st-visual st-visual--${size}`} data-view={view} role="img" aria-label={product.name}>
      {img ? <img src={img} alt="" loading="lazy" decoding="async" /> : <ProductArt visual={product.visual} className="st-art" />}
    </div>
  );
}

/** Price with Persian grouping. `from` systems read "از …", struck-through old price when discounted. */
export function Price({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  return (
    <div className={`st-price st-price--${size}`}>
      {product.oldPrice && (
        <span className="st-price__old">
          <s>{faNumber(product.oldPrice)}</s>
          <span className="st-price__off">٪{faNumber(off)}</span>
        </span>
      )}
      <span className="st-price__now">
        {product.priceFrom && <small>از</small>}
        <b>{faNumber(product.price)}</b>
        <small>تومان</small>
      </span>
    </div>
  );
}

export function StockBadge({ product }: { product: Product }) {
  return (
    <span className={`st-stock st-stock--${product.stock}`}>
      <i aria-hidden="true" />
      {STOCK_LABEL[product.stock]}
    </span>
  );
}

export function AddToCart({ product, qty = 1, block = false, compact = false }: { product: Product; qty?: number; block?: boolean; compact?: boolean }) {
  const cart = useCart();
  const inCart = cart.qtyOf(product.slug);
  return (
    <button
      type="button"
      className={`st-btn st-btn--primary st-addbtn${block ? " st-btn--block" : ""}${compact ? " st-addbtn--compact" : ""}`}
      data-in-cart={inCart > 0 || undefined}
      onClick={() => cart.add(product.slug, qty)}
      aria-label={compact ? `افزودن ${product.name} به سبد خرید` : undefined}
    >
      <Icon name="cart" size={18} />
      {!compact && <span>{inCart > 0 ? "افزودن دوباره" : "افزودن به سبد"}</span>}
      {compact && inCart > 0 && <span className="st-addbtn__n num">{faNumber(inCart)}</span>}
    </button>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  const cat = getCategory(p.category);
  const sub = getSub(p.category, p.sub);
  const href = `/products/${p.slug}`;
  return (
    <article className="st-card">
      <NavLink to={href} className="st-card__media" tabIndex={-1} aria-hidden="true">
        <ProductVisual product={p} />
        <span className="st-card__badge">{sub?.name ?? cat.short}</span>
        {p.oldPrice && <span className="st-card__sale">حراج</span>}
      </NavLink>
      <div className="st-card__body">
        <div className="st-card__meta">
          <StockBadge product={p} />
          <span className="st-card__sku latin">{p.sku}</span>
        </div>
        <h3 className="st-card__name">
          <NavLink to={href}>{p.name}</NavLink>
        </h3>
        <p className="st-card__sum">{p.summary}</p>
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
