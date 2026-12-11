import { readCatalogue } from "./catalogue.server";
import { readJournalSeoEntries } from "./journal.server";
import { seoPages, siteDescription, type SeoFields } from "./seo";
import { readSeoCollections } from "./seoCollections.server";
import { readPublicSeo } from "./seo.server";

export type AuditType = "products" | "taxonomy" | "pages" | "journal";
type Catalogue = Awaited<ReturnType<typeof readCatalogue>>;
type Entry = { type: AuditType; path: string; name: string; edit: string; summary: string; fields?: SeoFields; empty?: boolean; featured?: boolean; missingAlt?: number };

export async function publishedSeoEntries(catalogue?: Catalogue): Promise<Entry[]> {
  const [products, collections, articles, seo] = await Promise.all([
    catalogue ?? readCatalogue(), readSeoCollections(), readJournalSeoEntries(), readPublicSeo(),
  ]);
  const entries: Entry[] = [
    ...seoPages.map(({ path, title }) => ({ type: "pages" as const, path, edit: path, name: title, summary: siteDescription, fields: seo[path] })),
    ...collections.map(({ path, title, products }) => ({ type: "taxonomy" as const, path, edit: path, name: title, summary: title, fields: seo[path], empty: !products.length })),
    ...products.filter(({ status }) => status === "published").map(({ product, seoTitle, seoDescription, seoOptions }) => ({
      type: "products" as const, path: "/products/" + encodeURIComponent(product.slug) + "/", edit: product.slug,
      name: product.name, summary: product.summary, fields: { ...seoOptions, title: seoTitle, description: seoDescription },
      featured: product.featured, missingAlt: product.images?.filter((image) => !product.imageAlt?.[image]?.trim()).length,
    })),
    ...articles.map(({ path, title, description }) => ({ type: "journal" as const, path, edit: path, name: title, summary: description, fields: seo[path] })),
  ];
  return [...new Map(entries.reverse().map((entry) => [entry.path, entry])).values()].reverse();
}

export function sitemapExclusion(entry: Entry, preview = false): "preview" | "empty" | "noindex" | "canonical" | null {
  if (preview) return "preview";
  if (entry.empty) return "empty";
  if (entry.fields?.noindex) return "noindex";
  if (entry.fields?.canonical && entry.fields.canonical !== entry.path) return "canonical";
  return null;
}
