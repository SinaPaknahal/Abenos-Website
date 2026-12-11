import { normalizeFa } from "@/lib/format";
import Link from "next/link";
import type { readCatalogue } from "@/site/catalogue.server";
import { Icon } from "@/components/ui";
import { SeoListPager, seoListPage } from "./SeoListPager";

type Catalogue = Awaited<ReturnType<typeof readCatalogue>>;
const base = "/admin?view=seo";
export function SeoSection({ catalogue, q, issue, page }: { catalogue: Catalogue; q?: string; issue?: string; page?: string }) {
  const search = (q ?? "").slice(0, 120);
  const query = normalizeFa(search.trim());
  const matchingMedia = catalogue.map(({ product }) => ({
    product, missing: (product.images ?? []).filter((image) => !product.imageAlt?.[image]?.trim()).length,
  })).filter(({ product, missing }) =>
    normalizeFa([product.name, product.sku, product.latin].join(" ")).includes(query)
    && (issue === "all" ? !!product.images?.length : issue === "empty" ? !product.images?.length : missing > 0),
  );
  const { rows, current, last } = seoListPage(matchingMedia, page);
  const href = base + "&" + new URLSearchParams({ scope: "media", issue: issue ?? "alt", q: search });
  const count = new Intl.NumberFormat("fa-IR");
  return <section className="admin-panel seo-list seo-media">
    <header className="seo-workspace__hero"><div><h2>سئوی تصاویر</h2><p>متن جایگزین (Alt Text) تصاویر کاتالوگ را بررسی و تکمیل کنید.</p></div><Icon name="layers" size={32} /></header>
      <form className="admin-table-tools" action="/admin/"><input type="hidden" name="view" value="seo" /><input type="hidden" name="scope" value="media" />
        <input type="search" name="q" defaultValue={search} maxLength={120} placeholder="نام یا کد محصول" aria-label="نام یا کد محصول" />
        <select name="issue" defaultValue={issue ?? "alt"} aria-label="وضعیت تصاویر"><option value="alt">متن جایگزین ناقص</option><option value="all">همهٔ محصولات دارای تصویر</option><option value="empty">محصولات بدون تصویر</option></select>
        <button className="admin-primary">جست‌وجو</button></form>
      <p className="seo-media__count">{count.format(matchingMedia.length)} محصول</p>
      {rows.length ? <ul>{rows.map(({ product, missing }) => <li key={product.slug}>
        <div className="seo-catalogue__item"><span aria-hidden="true">{product.images?.[0] ? <img src={product.images[0]} alt="" loading="lazy" /> : <Icon name="layers" />}</span>
          <div><strong>{product.name}</strong><small>{count.format(product.images?.length ?? 0)} تصویر · <bdi>{product.sku}</bdi></small></div>
        </div>
        <div className="seo-flags"><span data-ok={missing === 0 && !!product.images?.length}>{missing ? count.format(missing) + " تصویر بدون Alt Text" : product.images?.length ? "Alt Text کامل" : "بدون تصویر"}</span></div>
        <Link className="seo-media__edit" href={base + "&edit=" + encodeURIComponent(product.slug) + "#seo-image-fields"}>ویرایش Alt Text <span aria-hidden="true">←</span></Link>
      </li>)}</ul> : <p>محصولی با این فیلتر پیدا نشد.</p>}
      <SeoListPager current={current} last={last} href={href} />
  </section>;
}
