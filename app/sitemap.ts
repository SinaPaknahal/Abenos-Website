import type { MetadataRoute } from "next";
import { isSearchPreview, siteOrigin } from "@/site/seo.server";
import { publishedSeoEntries, sitemapExclusion } from "@/site/seoInventory.server";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin || isSearchPreview()) return [];
  return (await publishedSeoEntries()).filter((entry) => !sitemapExclusion(entry)).map(({ path }) => ({ url: new URL(path, origin).href }));
}
