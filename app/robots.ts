import type { MetadataRoute } from "next";
import { isSearchPreview, siteOrigin } from "@/site/seo.server";

export default function robots(): MetadataRoute.Robots {
  if (isSearchPreview()) return { rules: { userAgent: "*", disallow: "/" } };
  const origin = siteOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
    ...(origin ? { sitemap: new URL("/sitemap.xml", origin).href } : {}),
  };
}
