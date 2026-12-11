import { database } from "@/site/catalogue.server";
import { publishedSeoEntries } from "@/site/seoInventory.server";
import type { readCatalogue } from "@/site/catalogue.server";

const number = new Intl.NumberFormat("fa-IR");
const date = new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric", timeZone: "UTC" });

export async function PerformanceSummary({ catalogue, includeSeo }: { catalogue?: Awaited<ReturnType<typeof readCatalogue>>; includeSeo: boolean }) {
  const [trend, seo] = await Promise.all([
    database().query<{ day: string; total: number }>(`WITH dates AS (
      SELECT (now() AT TIME ZONE 'Asia/Tehran')::date - n AS day FROM generate_series(0, 29) AS n
    ), counts AS (
      SELECT (created_at AT TIME ZONE 'Asia/Tehran')::date AS day, count(*)::int AS total
      FROM abnoos_inquiries WHERE payload->>'kind'='proforma'
        AND created_at >= ((SELECT min(day) FROM dates)::timestamp AT TIME ZONE 'Asia/Tehran')
      GROUP BY 1
    ) SELECT dates.day::text, coalesce(total,0)::int AS total FROM dates LEFT JOIN counts USING (day) ORDER BY day`),
    includeSeo ? publishedSeoEntries(catalogue) : Promise.resolve([]),
  ]);
  const days = trend.rows.slice(-7);
  const sum = (rows: typeof days) => rows.reduce((total, row) => total + row.total, 0);
  const published = seo.filter(({ empty }) => !empty);
  const complete = published.filter(({ fields }) => fields?.title?.trim() && fields.description?.trim()).length;
  return <section className={includeSeo ? "admin-panel support-panel performance-summary" : "performance-summary"}>
    <h2>{includeSeo ? "گزارش سادهٔ فروش و سئو" : "روند درخواست خرید"}</h2>
    <div className="performance-summary__counts">{[["امروز", days.at(-1)?.total ?? 0], ["۷ روز اخیر", sum(days)], ["۳۰ روز اخیر", sum(trend.rows)]].map(([label, total]) =>
      <div key={label}><strong>{number.format(Number(total))}</strong><small>{label}</small></div>)}</div>
    <p>تعداد پیش‌فاکتورهای ثبت‌شده. پرداخت نهایی در این جریان ثبت نمی‌شود.</p>
    <div className="performance-summary__bars" aria-label="پیش‌فاکتورهای هفت روز اخیر">
      {days.map(({ day, total }) => <div key={day}><span>{date.format(new Date(day))}</span><progress value={total} max={Math.max(1, ...days.map((row) => row.total))} aria-label={date.format(new Date(day))} /><bdi>{number.format(total)}</bdi></div>)}
    </div>
    <a href="/admin/?view=inquiries&kind=proforma">مشاهدهٔ پیش‌فاکتورها ←</a>
    {includeSeo && <div className="performance-summary__seo"><h3>وضعیت سئو</h3><p>{number.format(complete)} از {number.format(published.length)} صفحه عنوان و توضیح اختصاصی دارند.</p>
      {!!published.length && <progress value={complete} max={published.length} aria-label="پوشش عنوان و توضیح سئو" />}
      <a href="/admin/?view=seo&scope=technical">باز کردن ممیزی سئو ←</a></div>}
  </section>;
}
