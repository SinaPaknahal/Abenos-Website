export function discountedPrice(base: number, percent: number) {
  return Math.round(base * ((100 - percent) / 100));
}
