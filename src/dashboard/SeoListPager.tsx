import Link from "next/link";

const format = new Intl.NumberFormat("fa-IR");
export const seoListPageSize = 12;
export function seoListPagination(total: number, page?: string) {
  const last = Math.max(1, Math.ceil(total / seoListPageSize));
  const current = Math.min(last, Math.max(1, Number.parseInt(page ?? "", 10) || 1));
  return { current, last, offset: (current - 1) * seoListPageSize };
}
export function seoListPage<T>(items: T[], page?: string) {
  const { current, last, offset } = seoListPagination(items.length, page);
  return { rows: items.slice(offset, offset + seoListPageSize), current, last };
}

export function SeoListPager({ current, last, href }: { current: number; last: number; href: string }) {
  if (last < 2) return null;
  return <nav className="seo-links seo-list-pager" aria-label="صفحه‌بندی">
    {current > 1 && <Link href={href + "&seoPage=" + (current - 1)}>قبلی</Link>}
    <span>صفحهٔ {format.format(current)} از {format.format(last)}</span>
    {current < last && <Link href={href + "&seoPage=" + (current + 1)}>بعدی</Link>}
  </nav>;
}
