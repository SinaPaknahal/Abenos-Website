"use client";
/** "Added to cart" confirmation, shown for a few seconds after any Add to Cart. */
import { useEffect } from "react";
import { getProduct } from "@/content/products";
import { ProductVisual } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { faDigits, faNumber } from "@/lib/format";
import { useCart } from "@/store/cart";

export function CartFlash() {
  const { flash, dismissFlash, count, subtotal } = useCart();
  const { path } = useNav();
  const p = flash ? getProduct(flash.slug) : null;

  useEffect(() => {
    if (!flash) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismissFlash();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [flash, dismissFlash]);
  useEffect(() => dismissFlash(), [path, dismissFlash]);

  if (!flash || !p || path.startsWith("/cart")) return null;
  return (
    <div className="store st-flash" role="status" aria-live="polite" key={flash.at}>
      <div className="st-flash__head">
        <span className="st-flash__ok">
          <Icon name="check" size={14} />
        </span>
        <strong>به سبد خرید اضافه شد</strong>
        <button type="button" className="st-flash__x" onClick={dismissFlash} aria-label="بستن">
          <Icon name="close" size={16} />
        </button>
      </div>
      <div className="st-flash__item">
        <ProductVisual product={p} size="sm" />
        <div>
          <span className="st-flash__name">{p.name}</span>
          <span className="st-muted st-small">
            {faDigits(flash.qty)} عدد · سبد: {faDigits(count)} کالا، <span className="num">{faNumber(subtotal)}</span> تومان
          </span>
        </div>
      </div>
      <div className="st-flash__actions">
        <NavLink to="/cart" className="st-btn st-btn--primary st-btn--sm" onClick={dismissFlash}>
          مشاهده سبد خرید
        </NavLink>
        <button type="button" className="st-btn st-btn--outline st-btn--sm" onClick={dismissFlash}>
          ادامه خرید
        </button>
      </div>
    </div>
  );
}
