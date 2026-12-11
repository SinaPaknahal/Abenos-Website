import type { Metadata } from "next";
import { readStoreSettings } from "./storeControl.server";
import { seoPages, siteDescription, type SeoFields } from "./seo";

export function siteOrigin(): URL | undefined {
  return new URL("https://abnoos-p.com/");
}

export const isSearchPreview = () => process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export function pageSeo(path: string, title: string, description: string, options: SeoFields = {}): Metadata {
  return {
    title, description,
    ...(siteOrigin() ? { alternates: { canonical: new URL(options.canonical || path, siteOrigin()).href } } : {}),
    robots: (options.noindex || isSearchPreview()) ? { index: false, follow: true } : undefined,
    openGraph: { title: options.socialTitle || title, description: options.socialDescription || description, type: "website", siteName: "آبنوس" },
  };
}

export async function readPublicSeo(): Promise<Record<string, SeoFields>> {
  return (await readStoreSettings()).publicSeo ?? {};
}

export async function publicPageMetadata(path: string): Promise<Metadata> {
  const fields = (await readPublicSeo())[path];
  return pageSeo(path, fields?.title || seoPages.find((page) => page.path === path)?.title || "آبنوس", fields?.description || siteDescription, fields);
}
