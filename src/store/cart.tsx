"use client";
/**
 * Cart state (frontend only). Lines are { slug, qty }; prices are always read from
 * the catalogue so they can never go stale in storage. Persisted in localStorage.
 * Replace `load`/`save` with API calls when a backend exists.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getProduct, type Product } from "@/content/products";
import { load, save } from "./persist";

const KEY = "abnoos.cart.v1";
export const MAX_QTY = 99;

export type CartLine = { slug: string; qty: number };
export type CartItem = CartLine & { product: Product; total: number };

type CartApi = {
  ready: boolean;
  items: CartItem[];
  count: number;
  subtotal: number;
  /** savings from oldPrice, for the summary */
  savings: number;
  hasQuoteItems: boolean;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  qtyOf: (slug: string) => number;
  /** last added line, used by the "added to cart" panel */
  flash: { slug: string; qty: number; at: number } | null;
  dismissFlash: () => void;
};

const CartContext = createContext<CartApi | null>(null);
export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n) || 1));

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [flash, setFlash] = useState<CartApi["flash"]>(null);
  const flashTimer = useRef(0);

  useEffect(() => {
    const saved = load<CartLine[]>(KEY, []);
    setLines(saved.filter((l) => getProduct(l.slug)).map((l) => ({ slug: l.slug, qty: clamp(l.qty) })));
    setReady(true);
    // keep several tabs in sync
    const onStorage = (e: StorageEvent) => e.key === KEY && setLines(load<CartLine[]>(KEY, []));
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (ready) save(KEY, lines);
  }, [lines, ready]);

  const add = useCallback((slug: string, qty = 1) => {
    if (!getProduct(slug)) return;
    setLines((ls) => {
      const found = ls.find((l) => l.slug === slug);
      return found ? ls.map((l) => (l.slug === slug ? { ...l, qty: clamp(l.qty + qty) } : l)) : [...ls, { slug, qty: clamp(qty) }];
    });
    setFlash({ slug, qty, at: Date.now() });
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 4200);
  }, []);
  const setQty = useCallback((slug: string, qty: number) => setLines((ls) => ls.map((l) => (l.slug === slug ? { ...l, qty: clamp(qty) } : l))), []);
  const remove = useCallback((slug: string) => setLines((ls) => ls.filter((l) => l.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);
  const dismissFlash = useCallback(() => setFlash(null), []);

  const api = useMemo<CartApi>(() => {
    const items = lines
      .map((l) => {
        const product = getProduct(l.slug)!;
        return { ...l, product, total: product.price * l.qty };
      })
      .filter((i) => i.product);
    return {
      ready,
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.total, 0),
      savings: items.reduce((n, i) => n + (i.product.oldPrice ? (i.product.oldPrice - i.product.price) * i.qty : 0), 0),
      hasQuoteItems: items.some((i) => i.product.priceFrom),
      add,
      setQty,
      remove,
      clear,
      qtyOf: (slug) => lines.find((l) => l.slug === slug)?.qty ?? 0,
      flash,
      dismissFlash,
    };
  }, [lines, ready, add, setQty, remove, clear, flash, dismissFlash]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export { FREE_SHIPPING_FROM, SHIPPING_FEE, shippingFor, VAT_RATE, cartTotals } from "./pricing";
