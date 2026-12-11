import { priorityQueue } from "./seoPriority";
import { CopySeoAddress } from "./CopySeoAddress";
import Link from "next/link";
import { normalizeFa } from "@/lib/format";
import { isSearchPreview, siteOrigin } from "@/site/seo.server";
import { publishedSeoEntries, sitemapExclusion, type AuditType } from "@/site/seoInventory.server";

const base = "/admin?view=seo";
const types = { products: "محصول", taxonomy: "دسته و برند", pages: "صفحهٔ عمومی", journal: "مقاله" };
const issueLabels = {
  missing: "متادیتای اختصاصی ناقص",
  duplicateTitle: "عنوان تکراری",
  duplicateDescription: "توضیح تکراری",
  alt: "متن جایگزین ناقص",
  canonical: "مقصد Canonical نیازمند بررسی",
};
const auditLink = (issue?: string, kind?: string) =>
  base + "&" + new URLSearchParams({ scope: "technical", ...(issue ? { issue } : {}), ...(kind ? { kind } : {}) });
const actions = {
  missing: "عنوان و توضیحات اختصاصی را تکمیل کنید. ممکن است نسخهٔ پیش‌فرض نمایش داده شود.",
  duplicateTitle: "عنوان نتیجهٔ جست‌وجو را از صفحات هم‌نوع متمایز کنید.",
  duplicateDescription: "توضیح اختصاصی برای این صفحه بنویسید.",
  alt: "متن جایگزین تصاویر ثبت‌شده را تکمیل کنید.",
  canonical: "مقصد Canonical را بررسی کنید. در فهرست صفحات منتشرشده، مقصد واجد شرایطی پیدا نشد.",
};
const exclusions = { preview: "محیط پیش‌نمایش", empty: "مجموعهٔ بدون محصول منتشرشده", noindex: "دستور noindex", canonical: "نسخهٔ اصلی در نشانی دیگری است" };
const format = new Intl.NumberFormat("fa-IR");

export async function SeoAudit({ catalogue, overview, kind, issue, page, compactDate }: {
  catalogue: NonNullable<Parameters<typeof publishedSeoEntries>[0]>; overview: boolean; compactDate?: Date; kind?: string; issue?: string; page?: string;
}) {
  const entries = await publishedSeoEntries(catalogue);
  const productionEntries = new Map(entries.map((entry) => [entry.path, entry]));
  const counts = new Map<string, number>();
  const keyOf = (entry: typeof entries[number], field: "title" | "description") =>
    entry.type + "|" + field + "|" + normalizeFa(entry.fields?.[field]?.trim() || (field === "title" ? entry.name : entry.summary));
  for (const entry of entries.filter((row) => !sitemapExclusion(row))) for (const field of ["title", "description"] as const) {
    const key = keyOf(entry, field);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const rows = entries.map((entry) => {
    const target = entry.fields?.canonical;
    const exclusion = sitemapExclusion(entry);
    const destination = target ? productionEntries.get(target) : undefined;
    const flags = {
      missing: !entry.empty && (!entry.fields?.title?.trim() || !entry.fields.description?.trim()),
      duplicateTitle: !exclusion && (counts.get(keyOf(entry, "title")) ?? 0) > 1,
      duplicateDescription: !exclusion && (counts.get(keyOf(entry, "description")) ?? 0) > 1,
      alt: !!entry.missingAlt,
      canonical: !!target && target !== entry.path && (!destination || !!sitemapExclusion(destination)),
    };
    return { entry, exclusion, flags };
  });
  const matches = rows.filter(({ entry, flags }) =>
    (!kind || kind === entry.type) &&
    (issue === "all" ? true : issue && Object.hasOwn(actions, issue) ? flags[issue as keyof typeof actions] : Object.values(flags).some(Boolean)));
  const priority: Record<AuditType, number> = { pages: 0, taxonomy: 1, products: 2, journal: 3 };
  matches.sort((a, b) => Number(b.flags.canonical) - Number(a.flags.canonical) || priority[a.entry.type] - priority[b.entry.type]);
  const preview = isSearchPreview();
  const origin = siteOrigin();
  const issueKeys = Object.keys(issueLabels) as (keyof typeof issueLabels)[];
  const issueCounts = issueKeys.map((key) => ({ key, count: rows.filter(({ flags }) => flags[key]).length }))
    .filter(({ count }) => count > 0).sort((a, b) => b.count - a.count);
  const contentTypes = Object.keys(types) as AuditType[];
  const percent = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 0 });
  if (overview) return <div className={compactDate ? "seo-overview seo-overview--compact" : "seo-overview"}>
    <header className="seo-overview__hero">
      <div>{compactDate ? <h1>میز کار سئو</h1> : <h2>میز کار سئو</h2>}
        {compactDate ? <time dateTime={compactDate.toISOString()}>{new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "Asia/Tehran" }).format(compactDate)}</time> : <p>اولویت‌های اصلاح بر اساس ممیزی داخلی صفحات منتشرشده</p>}</div>
      <Link href={auditLink()}>باز کردن ممیزی</Link>
    </header>
    <div className="seo-overview__top">
      <section className="admin-panel seo-priority">
        <h3>اولویت امروز</h3>
        {matches.length ? <ul>{(compactDate ? priorityQueue(matches) : matches.slice(0, 5)).map(({ entry, flags }) => <li key={entry.path}>
          <div><strong>{entry.name}</strong><small>{compactDate && (flags.canonical ? "اولویت فنی · " : entry.path === "/" ? "صفحهٔ اصلی · " : entry.featured ? "محصول ویژهٔ کاتالوگ · " : types[entry.type] + " · ")}{issueKeys.filter((key) => flags[key]).map((key) => issueLabels[key]).join(" · ")}</small></div>
          <Link aria-label={"ویرایش سئوی " + entry.name} href={base + (entry.type === "products" ? "" : "&scope=" + entry.type) + "&edit=" + encodeURIComponent(entry.edit)}>ویرایش <span aria-hidden="true">←</span></Link>
        </li>)}</ul> : <p>در بررسی فعلی موردی برای اصلاح پیدا نشد.</p>}
      </section>
      <div className="seo-overview__summary">
        <Link href={auditLink()}><strong>{format.format(matches.length)}</strong>{compactDate ? "صفحه نیازمند بررسی در ممیزی داخلی" : "صفحهٔ نیازمند بررسی"}</Link>
        <Link href={auditLink("all")}><strong>{format.format(entries.length)}</strong>صفحهٔ منتشرشده</Link>
        <nav className="seo-links" aria-label="میان‌برهای میز کار"><Link href="/admin?view=content">مجله</Link><Link href={base + "&scope=tasks"}>وظایف</Link></nav>
      </div>
    </div>
    <div className="seo-overview__charts">
      <section className="admin-panel seo-overview__chart">
        <h3>مشکلات به تفکیک نوع</h3><p>تعداد صفحات درگیر در هر نوع مشکل</p>
        {issueCounts.length ? issueCounts.map(({ key, count }) => <Link className="seo-chart-row" key={key} href={auditLink(key)}>
          <span>{issueLabels[key]}<strong>{format.format(count)} صفحه</strong></span>
          <progress value={count} max={entries.length} aria-label={issueLabels[key]} />
        </Link>) : <p>در بررسی فعلی مشکلی ثبت نشده است.</p>}
      </section>
      <section className="admin-panel seo-overview__chart">
        <h3>پوشش متادیتا بر اساس محتوا</h3><p>صفحات دارای عنوان و توضیح اختصاصی</p>
        {contentTypes.map((type) => {
          const scoped = rows.filter(({ entry }) => entry.type === type && !entry.empty);
          const complete = scoped.filter(({ flags }) => !flags.missing).length;
          return scoped.length ? <Link className="seo-chart-row" key={type} href={auditLink("missing", type)}>
            <span>{types[type]}<strong>{format.format(complete)} از {format.format(scoped.length)} · {percent.format(complete / scoped.length)}</strong></span>
            <progress value={complete} max={scoped.length} aria-label={types[type]} />
          </Link> : <div className="seo-chart-row" key={type}><span>{types[type]}<small>صفحه‌ای برای بررسی وجود ندارد</small></span></div>;
        })}
      </section>
    </div>
  </div>;
  const pageSize = 20;
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const pageNumber = Math.min(pageCount, Math.max(1, Number.parseInt(page ?? "", 10) || 1));
  const currentRows = matches.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  return <section className="admin-panel seo-list seo-audit-list">
    <header className="seo-workspace__hero"><div><h2>ممیزی صفحات منتشرشده</h2><p>{format.format(matches.length)} صفحه در این فیلتر</p></div><Link className="seo-hero-action" href={base + "&scope=tools"}>ابزارهای فنی <span aria-hidden="true">←</span></Link></header>
    <p>بررسی محلی بر اساس تنظیمات و محتوای ثبت‌شده. وضعیت واقعی ایندکس گوگل از این بررسی مشخص نمی‌شود.</p>
      <p>{preview ? "نقشهٔ سایت محلی خالی است. جدول وضعیت مورد انتظار در تولید را هم نشان می‌دهد." : "جدول وضعیت تنظیم‌شده برای انتشار را نشان می‌دهد."}</p>
      <form className="admin-table-tools" action="/admin/"><input type="hidden" name="view" value="seo" /><input type="hidden" name="scope" value="technical" />
        <select name="kind" aria-label="نوع صفحه" defaultValue={kind ?? ""}><option value="">همهٔ نوع‌ها</option>{Object.entries(types).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select>
        <select name="issue" aria-label="نوع مشکل" defaultValue={issue ?? ""}><option value="">همهٔ موارد نیازمند بررسی</option><option value="all">همهٔ صفحات منتشرشده</option>
          <option value="missing">متادیتای ناقص</option><option value="duplicateTitle">عنوان تکراری</option><option value="duplicateDescription">توضیح تکراری</option><option value="alt">متن جایگزین ناقص</option><option value="canonical">مقصد Canonical نیازمند بررسی</option>
        </select><button className="admin-primary">اعمال فیلتر</button></form>
    {currentRows.length ? <ul>{currentRows.map(({ entry, exclusion, flags }) => <li key={entry.path}>
      <div><strong>{entry.name} · {types[entry.type]}</strong><small><a href={entry.path} target="_blank" rel="noopener noreferrer"><bdi>{new URL(entry.path, origin).href}</bdi></a></small>
        {(Object.keys(actions) as (keyof typeof actions)[]).filter((key) => flags[key]).map((key) => <small key={key}>{actions[key]}</small>)}
        <small>Canonical <bdi>{entry.fields?.canonical || entry.path}</bdi> · {entry.fields?.noindex || entry.empty ? "درخواست عدم ایندکس" : "قابل بررسی برای ایندکس در تولید"} · نقشهٔ تولید {exclusion ? "خارج، " + exclusions[exclusion] : "داخل"}</small>
      </div>
      <Link href={base + (entry.type === "products" ? "" : "&scope=" + entry.type) + "&edit=" + encodeURIComponent(entry.edit)}>ویرایش سئو</Link>
    </li>)}</ul> : <p>موردی با این فیلتر پیدا نشد.</p>}
    {pageCount > 1 && <nav className="seo-links" aria-label="صفحه‌بندی ممیزی">
      {pageNumber > 1 && <Link href={auditLink(issue, kind) + "&seoPage=" + (pageNumber - 1)}>قبلی</Link>}
      <span>{format.format(pageNumber)} از {format.format(pageCount)}</span>
      {pageNumber < pageCount && <Link href={auditLink(issue, kind) + "&seoPage=" + (pageNumber + 1)}>بعدی</Link>}
    </nav>}
  </section>;
}
