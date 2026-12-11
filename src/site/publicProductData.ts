import type { Product } from "@/content/products";

export function publicProductData(product: Product, origin: URL | undefined, online: boolean) {
  const url = origin ? new URL("/products/" + encodeURIComponent(product.slug) + "/", origin).href : undefined;
  const images = (product.images ?? []).flatMap((image) => {
    try {
      const resolved = new URL(image, origin);
      return ["http:", "https:"].includes(resolved.protocol) ? [resolved.href] : [];
    } catch { return []; }
  });
  const fixedPrice = Number.isFinite(product.price) && product.price > 0 && !product.priceFrom && product.stock !== "order";
  const offer = online && fixedPrice ? {
    url, price: product.price * 10, priceCurrency: "IRR" as const,
    availability: product.availableQuantity === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
  } : undefined;
  return { url, images, fixedPrice, offer };
}
