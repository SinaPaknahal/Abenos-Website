import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { type Category } from "@/content/products";
import { database, type readCatalogue } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";

type Catalogue = Awaited<ReturnType<typeof readCatalogue>>;
const number = new Intl.NumberFormat("fa-IR");
const day = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "short", timeZone: "UTC" });
const quantityLink = "/admin?view=inventory&publication=published";
const needsInfo = ({ product, brand }: Catalogue[number]) =>
  [!brand?.trim() && "برند", !product.images?.length && "تصویر", !product.specs.length && "مشخصات فنی"].filter(Boolean);

export async function ProductActivity() {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return null;
  let points: { day: string; count: number; inventory: number }[];
  try {
    const { rows } = await database().query<typeof points[number]>(`
      WITH today AS (SELECT (now() AT TIME ZONE 'Asia/Tehran')::date AS d),
      days AS (SELECT d - n AS day FROM today CROSS JOIN generate_series(0, 6) AS n),
      changes AS (
        SELECT (happened_at AT TIME ZONE 'Asia/Tehran')::date AS day, count(*) FILTER (WHERE action <> 'inventory.update')::int AS count,
          count(*) FILTER (WHERE action = 'inventory.update')::int AS inventory
        FROM abnoos_audit, today
        WHERE action IN ('product.create', 'product.update', 'inventory.update')
          AND happened_at >= ((d - 6)::timestamp AT TIME ZONE 'Asia/Tehran')
        GROUP BY 1
      )
      SELECT to_char(days.day, 'YYYY-MM-DD') AS day, coalesce(changes.count, 0) AS count, coalesce(changes.inventory, 0) AS inventory
      FROM days LEFT JOIN changes USING (day) ORDER BY days.day
    `);
    points = rows;
  } catch {
    return <p className="support-muted" role="status">دریافت تاریخچهٔ تغییرات ممکن نشد.</p>;
  }
  const max = Math.max(1, ...points.flatMap(({ count, inventory }) => [count, inventory]));
  return (
    <figure className="support-activity">
      <figcaption>{max === 1 && points.every(({ count, inventory }) => !count && !inventory) ? "در این هفت روز تغییری ثبت نشده است." : "تغییر محصول و موجودی در هفت روز اخیر"}</figcaption>
      <div className="support-chart-legend"><span>محصول</span><span>موجودی</span></div>
      <ol className="admin-stock-chart">
        {points.map(({ day: key, count, inventory }) => (
          <li key={key}>
            <div className="admin-stock-column support-chart-pair" aria-label={"تغییر محصول " + number.format(count) + "، تغییر موجودی " + number.format(inventory)}>
              {count > 0 && <div className="admin-stock-fill" style={{ blockSize: (count / max * 100) + "%" }}>{number.format(count)}</div>}
              {inventory > 0 && <div className="admin-stock-fill support-inventory-fill" style={{ blockSize: (inventory / max * 100) + "%" }}>{number.format(inventory)}</div>}
              {!count && !inventory && <span>{number.format(0)}</span>}
            </div>
            <time dateTime={key}>{day.format(new Date(key))}</time>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function ProductSupportOverview({ categories, catalogue, market, activity }: {
  categories: Category[]; catalogue: Catalogue; market: ReactNode; activity: ReactNode;
}) {
  const active = catalogue.filter(({ status }) => status === "published");
  const available = active.filter(({ product, quantity }) => product.stock === "in" && quantity !== 0);
  const out = active.filter(({ quantity }) => quantity === 0);
  const low = active.filter(({ product, quantity }) => product.stock === "low" && quantity !== 0);
  const alerts = [...out, ...low];
  const incomplete = active.filter((entry) => needsInfo(entry).length);
  const metrics = [
    { label: "کل محصولات", value: catalogue.length, href: "/admin?view=products" },
    { label: "موجود", value: available.length, href: quantityLink + "&stock=in" },
    { label: "کم‌موجود", value: low.length, href: quantityLink + "&stock=low" },
    { label: "ناموجود", value: out.length, href: quantityLink + "&stock=zero" },
  ];
  const breakdown = categories.map(({ id, name }) => ({
    id, name, count: alerts.filter(({ product }) => product.category === id).length,
  })).filter(({ count }) => count > 0).sort((a, b) => b.count - a.count);

  return (
    <div className="support-dashboard">
      <nav className="support-shortcuts" aria-label="اقدام‌های سریع">
        <Link href="/admin?view=new"><Icon name="plus" />افزودن محصول</Link>
        <Link href="/admin?view=prices"><Icon name="edit" />بازبینی قیمت‌ها</Link>
        <Link href="/admin?view=inventory"><Icon name="box" />مدیریت موجودی</Link>
      </nav>
      <div className="support-kpis">
        {metrics.map(({ label, value, href }) => <Link key={label} href={href}><span>{label}</span><strong>{number.format(value)}</strong></Link>)}
      </div>
      <div className="support-grid">
        {market}
        <section className="admin-panel support-panel">
          <h2>تغییرات کاتالوگ</h2>
          {activity}
        </section>
        <section className="admin-panel support-panel">
          <header><h2>هشدار موجودی <b className="admin-alert-count">{number.format(alerts.length)}</b></h2><Link href="/admin?view=inventory">فهرست موجودی ←</Link></header>
          {alerts.length ? <>
            <ul className="support-breakdown" aria-label="هشدار موجودی بر اساس دسته">
              {breakdown.map(({ id, name, count }) => (
                <li key={id}><span>{name}</span><b>{number.format(count)}</b><meter min={0} max={alerts.length} value={count} aria-label={name} /></li>
              ))}
            </ul>
            <ul className="admin-task-list">{alerts.slice(0, 5).map(({ product, quantity }) => (
              <li key={product.slug}><Link href={"/admin?product=" + product.slug + "#product-inventory"}>
                <span>{product.name}<small><bdi>{product.sku}</bdi></small></span>
                <small>{quantity === 0 ? "ناموجود" : quantity == null ? "موجودی محدود" : number.format(quantity) + " عدد"}</small>
              </Link></li>
            ))}</ul>
          </> : <p className="support-muted">هشداری در محصولات منتشرشده ثبت نشده است.</p>}
        </section>
        <section className="admin-panel support-panel">
          <header><h2>محصولات ناقص <b className="admin-alert-count">{number.format(incomplete.length)}</b></h2><Link href="/admin?view=products&amp;review=1">بررسی همه ←</Link></header>
          {incomplete.length ? <ul className="admin-task-list">{incomplete.slice(0, 5).map((entry) => (
            <li key={entry.product.slug}><Link href={"/admin?product=" + entry.product.slug}>
              <span>{entry.product.name}<small>{needsInfo(entry).join("، ")}</small></span><b aria-hidden="true">←</b>
            </Link></li>
          ))}</ul> : <p className="support-muted">اطلاعات پایهٔ محصولات کامل است.</p>}
        </section>
        <section className="admin-panel support-panel">
          <h2>بازبینی قیمت پس از تغییر ارز</h2>
          <p className="support-muted">وابستگی ارزی کالاها ثبت نشده است. برای ارزیابی، نرخ‌های بالا را با قیمت‌های کاتالوگ مقایسه کنید.</p>
          <Link href="/admin?view=prices">باز کردن قیمت‌ها ←</Link>
        </section>
        <section className="admin-panel support-panel">
          <h2>سفارش‌ها و روند فروش</h2>
          <p className="support-muted">سرویس سفارش به داشبورد متصل نیست. آمار فروش روزانه، هفتگی و ماهانه و وضعیت سفارش‌ها پس از اتصال در دسترس خواهند بود.</p>
        </section>
      </div>
    </div>
  );
}
