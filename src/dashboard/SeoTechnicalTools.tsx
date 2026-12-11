import { siteOrigin } from "@/site/seo.server";
import { CopySeoAddress } from "./CopySeoAddress";

export function SeoTechnicalTools() {
  const origin = siteOrigin();
  return <section className="seo-toolbox" aria-labelledby="seo-toolbox-title">
        <header><h2 id="seo-toolbox-title">ابزارهای فنی</h2><bdi>{origin?.hostname}</bdi></header>
        <div className="seo-toolbox__files">
          {[{ path: "/sitemap.xml", label: "Sitemaps", hint: "بعد از انتشار، نشانی را در گزارش Sitemaps سرچ کنسول ثبت کنید." },
            { path: "/robots.txt", label: "robots.txt", hint: "پس از انتشار، گزارش robots.txt را برای وضعیت خواندن فایل بررسی کنید." }].map(({ path, label, hint }) =>
            <article key={path}><h3 dir="ltr">{label}</h3><p>{hint}</p>
              {origin && <CopySeoAddress address={new URL(path, origin).href} />}
              <a href={path} target="_blank" rel="noopener noreferrer">مشاهدهٔ نسخهٔ فعلی <bdi>{path.slice(1)}</bdi> ↗</a>
            </article>)}
        </div>
        <div className="seo-toolbox__services">
          {[
            ["Search Console", "بازرسی URL و گزارش‌های ایندکس", "https://search.google.com/search-console"],
            ["PageSpeed Insights", "سرعت و تجربهٔ صفحه در موبایل و دسکتاپ", "https://pagespeed.web.dev/"],
            ["Rich Results Test", "آزمون واجد شرایط بودن برای نتایج ویژه", "https://search.google.com/test/rich-results"],
            ["Schema Markup Validator", "بررسی ساختار و خطاهای داده‌های ساختاریافته", "https://validator.schema.org/"],
          ].map(([label, hint, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer"><strong dir="ltr">{label} ↗</strong><small>{hint}</small></a>)}
        </div>
      </section>;
}
