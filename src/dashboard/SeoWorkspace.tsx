import { ProjectDesk } from "./ProjectDesk";
import { SeoAudit } from "./SeoAudit";
import { SeoTechnicalTools } from "./SeoTechnicalTools";
import { ShoppingChannels } from "./ShoppingChannels";
import { readSeoCollections } from "@/site/seoCollections.server";
import { SeoSection } from "./SeoSection";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { seoPages, siteDescription } from "@/site/seo";
import { readJournalSeoEntries } from "@/site/journal.server";
import { readPublicSeo } from "@/site/seo.server";
import type { readCatalogue } from "@/site/catalogue.server";
import { normalizeFa } from "@/lib/format";
import { updateSeo } from "./actions";
import { updatePublicSeo } from "./seoActions";
import { SeoRecords } from "./SeoRecords";
import { SeoEditor } from "./SeoEditor";

type Catalogue = Awaited<ReturnType<typeof readCatalogue>>;
type Props = { catalogue: Catalogue; scope?: string; edit?: string; q?: string; issue?: string; page?: string; publication?: string; canEditCoreSeo?: boolean; compactDate?: Date; kind?: string; missingOnly?: boolean };
const base = "/admin?view=seo";
const number = new Intl.NumberFormat("fa-IR");
const sections = [["taxonomy", "دسته‌ها و برندها"], ["products", "محصولات"], ["pages", "صفحات اصلی"], ["journal", "سئوی مقالات"]] as const;
const issues = [["missing", "متادیتای ناقص"], ["duplicate", "عنوان تکراری"], ["description", "توضیح تکراری"], ["image", "بدون عکس محصول"], ["alt", "متن جایگزین ناقص"]] as const;

export async function SeoWorkspace({ catalogue, scope, edit, q, issue, page, publication, canEditCoreSeo, kind, compactDate, missingOnly }: Props) {
  if (scope === "projects") return <ProjectDesk edit={edit} />;
  if (scope === "tools") return <SeoTechnicalTools />;
  if (scope === "shopping") return <ShoppingChannels catalogue={catalogue} />;
  if (scope === "keywords" || scope === "tasks" || scope === "calendar" || scope === "history") return <SeoRecords key={scope + (edit ?? "")} kind={scope} edit={edit} q={q} page={page} eventType={kind} />;
  if (["overview", "technical", "audit", "indexing", "schema", "performance", "reports", "redirects", "links", "integrations", "settings"].includes(scope ?? "")) {
    return <SeoAudit catalogue={catalogue} overview={scope === "overview"} kind={kind} issue={issue} page={page} compactDate={compactDate} />;
  }
  if (scope === "media") return <SeoSection catalogue={catalogue} q={q} issue={issue} page={page} />;
  const tab = sections.find(([key]) => key === scope)?.[0] ?? "products";
  const pages = tab === "taxonomy" ? (await readSeoCollections()).map((entry) => ({ ...entry, description: entry.title })) : tab === "pages" ? seoPages.map((entry) => ({ ...entry, description: siteDescription })) : tab === "journal" ? await readJournalSeoEntries() : [];
  const publicSeo = pages.length ? await readPublicSeo() : {};
  const product = tab === "products" ? catalogue.find(({ product }) => product.slug === edit) : undefined;
  const sitePage = pages.find(({ path }) => path === edit);
  if (product) return <SeoEditor key={product.product.slug} path={"/products/" + product.product.slug + "/"} name={product.product.name}
    summary={product.product.summary} title={product.seoTitle} description={product.seoDescription} options={product.seoOptions} back={base} product={product.product} published={product.status === "published"}
    action={updateSeo.bind(null, product.product.slug)} />;
  if (sitePage) return <SeoEditor key={sitePage.path} path={sitePage.path} name={sitePage.title} summary={sitePage.description}
    title={publicSeo[sitePage.path]?.title} description={publicSeo[sitePage.path]?.description} options={publicSeo[sitePage.path]} collection={tab === "taxonomy"} canEditAdvanced={tab !== "pages" || canEditCoreSeo === true} back={base + "&scope=" + tab}
    action={updatePublicSeo.bind(null, sitePage.path)} />;

  const published = catalogue.filter(({ status }) => status === "published");
  const titleOf = ({ seoTitle, product }: Catalogue[number]) => normalizeFa(seoTitle?.trim() || product.name);
  const titleCounts = new Map<string, number>();
  for (const entry of published) {
    const title = titleOf(entry);
    titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
  }
  const descriptionCounts = new Map<string, number>();
  for (const { seoDescription, product } of published) {
    const value = normalizeFa(seoDescription?.trim() || product.summary);
    if (value) descriptionCounts.set(value, (descriptionCounts.get(value) ?? 0) + 1);
  }
  const audit = catalogue.map((entry) => ({
    ...entry,
    flags: {
      missing: !entry.seoTitle?.trim() || !entry.seoDescription?.trim(),
      duplicate: (titleCounts.get(titleOf(entry)) ?? 0) > 1,
      description: (descriptionCounts.get(normalizeFa(entry.seoDescription?.trim() || entry.product.summary)) ?? 0) > 1,
      alt: entry.product.images?.some((image) => !entry.product.imageAlt?.[image]?.trim()) ?? false,
      image: !entry.product.images?.length,
    },
  }));
  const selectedIssue = issues.find(([key]) => key === (issue ?? (missingOnly ? "missing" : "")))?.[0];
  const search = typeof q === "string" ? q.slice(0, 120) : "";
  const query = normalizeFa(search);
  const publicationFilter = ["published", "draft", "archived"].includes(publication ?? "") ? publication : undefined;
  const matches = audit.filter(({ product, flags, status, brand, partNumber }) =>
    (!publicationFilter || status === publicationFilter) &&
    (!selectedIssue || flags[selectedIssue]) && query.split(/\s+/).every((term) =>
      normalizeFa([product.name, product.sku, product.latin, brand, partNumber].filter(Boolean).join(" ")).includes(term)));
  const pageSize = 20;
  const last = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(last, Math.max(1, Number.parseInt(page ?? "", 10) || 1));
  const rows = matches.slice((current - 1) * pageSize, current * pageSize);
  const filters = new URLSearchParams({ view: "seo", scope: "products" });
  if (publicationFilter) filters.set("publication", publicationFilter);
  if (search) filters.set("q", search);
  if (selectedIssue) filters.set("issue", selectedIssue);
  return <div className="seo-workspace">
    <header className="seo-workspace__hero"><div><h2>میز کار سئو</h2><p>صفحات نیازمند اصلاح را پیدا کنید و عنوان و توضیح آن‌ها را برای جست‌وجو تنظیم کنید.</p></div><Icon name="search" size={44} /></header>
    <nav className="seo-links" aria-label="ابزارهای مرتبط"><Link href={base + "&scope=media"}>متن تصاویر</Link><Link href={base + "&scope=keywords"}>کلمات کلیدی</Link></nav>
    {tab === "products" && <>
      <div className="seo-metrics">{issues.map(([key, label]) => <Link key={key} href={base + "&issue=" + key} aria-current={selectedIssue === key ? "true" : undefined}><strong>{number.format(audit.filter(({ flags }) => flags[key]).length)}</strong>{label}</Link>)}</div>
      <section className="admin-panel seo-list seo-catalogue">
        <form className="admin-table-tools" method="get" action="/admin/">
          <input type="hidden" name="view" value="seo" />
          <input type="search" name="q" defaultValue={search} maxLength={120} aria-label="جست‌وجوی محصول" placeholder="نام، کد، مدل یا برند" />
          <select name="issue" aria-label="نوع مشکل" defaultValue={selectedIssue ?? ""}>
            <option value="">همه محصولات</option>
            {issues.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <select name="publication" aria-label="وضعیت انتشار" defaultValue={publicationFilter ?? ""}>
            <option value="">همه وضعیت‌ها</option><option value="published">منتشرشده</option><option value="draft">پیش‌نویس</option><option value="archived">بایگانی</option>
          </select>
          <button className="admin-primary">اعمال فیلتر</button>
        </form>
        <div className="seo-catalogue__results"><strong>{number.format(matches.length)} محصول</strong>
          {(search || publicationFilter || selectedIssue) && <Link href={base}>پاک کردن فیلترها</Link>}
        </div>
        <ul>{rows.map(({ product, flags, status }) => <li key={product.slug}>
          <div className="seo-catalogue__item"><span aria-hidden="true">{product.images?.[0] ? <img src={product.images[0]} alt="" loading="lazy" /> : <Icon name="layers" />}</span>
            <div><strong>{product.name}</strong><small><bdi>{product.sku}</bdi> · {{ published: "منتشرشده", draft: "پیش‌نویس", archived: "بایگانی" }[status]}</small></div>
          </div>
          <div className="seo-flags">{issues.filter(([key]) => flags[key]).map(([key, label]) => <span key={key}>{label}</span>)}
            {!Object.values(flags).some(Boolean) && <span data-ok>بررسی‌های اولیه کامل</span>}</div>
          <Link href={base + "&edit=" + encodeURIComponent(product.slug)}>ویرایش سئو</Link>
        </li>)}</ul>
        {!rows.length && <p>محصولی با این فیلتر پیدا نشد.</p>}
        {last > 1 && <nav className="seo-links" aria-label="صفحه‌بندی محصولات">
          {current > 1 && <Link href={"/admin?" + filters + "&seoPage=" + (current - 1)}>قبلی</Link>}
          <span>{number.format(current)} از {number.format(last)}</span>
          {current < last && <Link href={"/admin?" + filters + "&seoPage=" + (current + 1)}>بعدی</Link>}
        </nav>}
      </section>
    </>}
    {(tab === "pages" || tab === "journal" || tab === "taxonomy") && <section className="admin-panel seo-list"><h2>{tab === "journal" ? "سئوی مقالات" : tab === "taxonomy" ? "دسته‌ها و برندهای کاتالوگ" : "صفحات اصلی سایت"}</h2>
      <ul>{pages.map(({ path, title }) => <li key={path}>
        <div><strong>{title}</strong><small><bdi>{path}</bdi></small></div>
        <span>{publicSeo[path]?.title && publicSeo[path]?.description ? "متادیتای اختصاصی" : "متادیتای پیش‌فرض"}</span>
        <Link href={base + "&scope=" + tab + "&edit=" + encodeURIComponent(path)}>ویرایش سئو</Link>
      </li>)}</ul>
    </section>}
  </div>;
}
