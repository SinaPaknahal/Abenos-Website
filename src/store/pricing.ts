/** Order money rules for the preview (Toman). Pure functions, shared by cart, checkout and tests. */

/** Shipping: free above 50M Toman, otherwise a flat fee. */
export const FREE_SHIPPING_FROM = 50_000_000;
export const SHIPPING_FEE = 1_200_000;
export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE);
/** VAT shown separately on Iranian invoices (10%). */
export const VAT_RATE = 0.1;

export function cartTotals(subtotal: number, shipping = shippingFor(subtotal)) {
  const vat = Math.round(subtotal * VAT_RATE);
  return { subtotal, shipping, vat, total: subtotal + shipping + vat };
}

export function proformaTotals(subtotal: number, taxPercent: number) {
  const vatRials = Math.round(subtotal * taxPercent / 10);
  return { subtotal, shipping: 0, vat: vatRials / 10, total: (subtotal * 10 + vatRials) / 10 };
}
