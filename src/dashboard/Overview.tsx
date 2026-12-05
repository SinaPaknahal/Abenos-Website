import type { ReactNode } from "react";
import Link from "next/link";
import type { readCatalogue } from "@/site/catalogue.server";
import { type Category } from "@/content/products";

type Catalogue = Awaited<ReturnType<typeof readCatalogue>>;
const number = new Intl.NumberFormat("fa-IR");
const needsSeo = ({ seoTitle, seoDescription }: Catalogue[number]) => !seoTitle || !seoDescription;

export function AdminOverview({ categories, catalogue, market, seoAccess }: { categories: Category[]; catalogue: Catalogue; market: ReactNode; seoAccess: boolean }) {
  const active = catalogue.filter(({ status }) => status === "published");
  const low = active.filter(({ product }) => product.stock === "low");
  const missingSeo = active.filter(needsSeo);
  const metrics = [
    { label: "کل محصولات", value: catalogue.length, href: "/admin?view=products", detail: number.format(active.length) + " محصول منتشرشده" },
    { label: "موجودی محدود", value: low.length, href: "/admin?view=inventory&stock=low" },
    { label: "نیازمند تکمیل سئو", value: missingSeo.length, href: "/admin?view=seo&missing=1" },
    { label: "پیش‌نویس", value: catalogue.filter(({ status }) => status === "draft").length, href: "/admin?view=products&publication=draft" },
  ];
  const coverage = [
    { label: "عنوان اختصاصی", count: active.filter(({ seoTitle }) => seoTitle).length },
    { label: "توضیحات اختصاصی", count: active.filter(({ seoDescription }) => seoDescription).length },
  ];
  const lowByCategory = categories.map(({ id, name }) => ({
    id, name, count: low.filter(({ product }) => product.category === id).length,
  })).filter(({ count }) => count > 0).sort((a, b) => b.count - a.count);
  return (
    <div className="admin-widget-board">
      <div className="admin-metrics">
        {metrics.filter(({ href }) => seoAccess || !href.includes("view=seo")).map(({ label, value, href, detail }, index) => (
          <Link key={label} href={href} className="admin-metric" data-metric={index === 1 ? "inventory" : index === 2 ? "seo" : undefined}>
            <span>{index === 0 && <small className="admin-metric-kicker">نمای کلی کاتالوگ</small>}<span className="admin-metric-label">{label}</span>{detail && <small>{detail}</small>}</span>
            <strong>{number.format(value)}</strong>
          </Link>
        ))}
      </div>
      {market}
      <div className="admin-overview-columns">
        <section className="admin-panel admin-review">
          <header><h2>هشدار موجودی <b className="admin-alert-count">{number.format(low.length)}</b></h2><Link href="/admin?view=inventory&amp;stock=low">مدیریت موجودی ←</Link></header>
          {low.length ? <>
            <ul className="admin-stock-chart" aria-label="کالاهای کم‌موجود به تفکیک دسته">
              {lowByCategory.map(({ id, name, count }) => (
                <li key={id}>
                  <div className="admin-stock-column">
                    <div className="admin-stock-fill" style={{ blockSize: (count / lowByCategory[0].count * 100) + "%" }}>
                      <b>{number.format(count)}</b>
                    </div>
                  </div>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
            <ul className="admin-task-list">{low.slice(0, 5).map(({ product, quantity }) => (
              <li key={product.slug}><Link href={"/admin?product=" + product.slug}>
                <span>{product.name}<small><bdi>{product.sku}</bdi></small></span>
                {quantity == null ? <b aria-hidden="true">←</b> : <small>{number.format(quantity)} عدد</small>}
              </Link></li>
            ))}</ul>
          </> : <p>کالایی با موجودی محدود ثبت نشده است.</p>}
        </section>
        {seoAccess && <section className="admin-panel admin-review">
          <header><h2>پوشش سئوی محصولات</h2><Link href="/admin?view=seo&amp;missing=1">بررسی موارد ناقص ←</Link></header>
          {active.length ? <ul className="admin-seo-chart" aria-label="پوشش فیلدهای سئو">
            {coverage.map(({ label, count }) => {
              const percent = Math.round(count / active.length * 100);
              return <li key={label}>
                <div className="admin-chart-ring" style={{ background: "conic-gradient(var(--c-secondary) " + percent + "%, var(--c-border) 0)" }}>
                  <strong>{number.format(percent)}٪</strong>
                </div>
                <span>{label}</span>
                <small>{number.format(count)} از {number.format(active.length)} محصول</small>
              </li>;
            })}
          </ul> : <p>هنوز محصولی منتشر نشده است.</p>}
          {missingSeo.length > 0 && <ul className="admin-task-list">
            {missingSeo.slice(0, 3).map(({ product, seoTitle, seoDescription }) => (
              <li key={product.slug}><Link href={"/admin?view=seo&edit=" + product.slug}>
                <span>{product.name}<small>{!seoTitle && !seoDescription ? "عنوان و توضیحات نیاز به تکمیل دارند" : !seoTitle ? "عنوان نیاز به تکمیل دارد" : "توضیحات نیاز به تکمیل دارند"}</small></span><b aria-hidden="true">←</b>
              </Link></li>
            ))}
          </ul>}
        </section>}
      </div>
    </div>
  );
}

export function SeoOverview({ catalogue, missingOnly = false }: { catalogue: Catalogue; missingOnly?: boolean }) {
  const entries = missingOnly ? catalogue.filter((entry) => entry.status === "published" && needsSeo(entry)) : catalogue;
  const published = catalogue.filter(({ status }) => status === "published");
  const titleCounts = new Map<string, number>();
  for (const { product, seoTitle } of published) {
    const title = (seoTitle || product.name).trim().toLowerCase();
    titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
  }
  const duplicates = [...titleCounts.values()].filter((count) => count > 1).length;
  return (
    <section>
      <div className="admin-panel">
        <h2>وضعیت سئوی کاتالوگ</h2>
        <p>{number.format(published.filter(needsSeo).length)} محصول نیازمند تکمیل متادیتا · {number.format(duplicates)} عنوان تکراری</p>
        <p>داده‌های Google Search Console و Analytics هنوز متصل نیستند.</p>
      </div>
      {missingOnly && <Link href="/admin?view=seo">مشاهدهٔ همه محصولات</Link>}
      {entries.length === 0 && <p className="admin-empty">موردی برای بررسی وجود ندارد.</p>}
      <ul className="admin-seo-list">
        {entries.map(({ product, seoTitle, seoDescription }) => (
          <li key={product.slug}>
            <div>
              <strong>{product.name}</strong>
              <p>{seoTitle && seoDescription ? "عنوان و توضیحات اختصاصی" : "عنوان یا توضیحات پیش‌فرض کاتالوگ"}</p>
            </div>
            <Link href={"/admin?view=seo&edit=" + product.slug}>ویرایش سئو</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
