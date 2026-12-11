import type { Metadata } from "next";
import { pageSeo, siteOrigin } from "@/site/seo.server";
import { notFound } from "next/navigation";
import { readCatalogue } from "@/site/catalogue.server";
import { readStoreSettings } from "@/site/storeControl.server";
import { salesOpen } from "@/site/storeControl";
import { ProductView } from "@/site/ProductView";
import { publicProductData } from "@/site/publicProductData";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = (await readCatalogue()).find(({ product }) => product.slug === slug);
  return entry ? pageSeo("/products/" + encodeURIComponent(slug) + "/", entry.seoTitle || entry.product.name, entry.seoDescription || entry.product.summary, entry.seoOptions) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [catalogue, settings] = await Promise.all([readCatalogue(), readStoreSettings()]);
  const entry = catalogue.find(({ product }) => product.slug === slug);
  if (!entry) notFound();
  const { product, brand, partNumber } = entry;
  const { url, images, offer } = publicProductData(product, siteOrigin(), salesOpen(settings));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    url,
    sku: product.sku || undefined,
    mpn: partNumber || undefined,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    image: images.length ? images : undefined,
    offers: offer ? { "@type": "Offer", ...offer } : undefined,
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /><ProductView slug={slug} /></>;
}
