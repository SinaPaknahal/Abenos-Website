import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { reviewInquiry } from "./inquiryActions";
import { Icon } from "@/components/ui";
import type { Order } from "@/store/account";
import { SeoListPager, seoListPageSize, seoListPagination } from "./SeoListPager";

const dates = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short",
});
const kinds: Record<string, string> = { quote: "استعلام قیمت", tech: "پرسش فنی", consult: "مشاوره", proforma: "پیش‌فاکتور" };

export async function InquiryDesk({ page, q, kind, status, overdue = false }: { page?: string; q?: string; kind?: string; status?: string; overdue?: boolean }) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return null;
  const search = (q ?? "").trim().slice(0, 100);
  const type = kind && Object.hasOwn(kinds, kind) ? kind : "";
  const reviewed = status === "new" ? false : status === "reviewed" ? true : null;
  const filter = `WHERE ($1='' OR payload->>'kind'=$1) AND ($2::boolean IS NULL OR reviewed=$2)
    AND strpos(lower(concat_ws(' ',reference,payload->>'name',payload->>'phone')),lower($3))>0
    ${overdue ? "AND NOT reviewed AND created_at < now() - interval '24 hours'" : ""}`;
  const args = [type, reviewed, search];
  const { rows: [counts] } = await database().query<{ total: number; unread: number }>(
    "SELECT count(*)::int AS total, count(*) FILTER (WHERE NOT reviewed)::int AS unread FROM abnoos_inquiries " + filter, args,
  );
  const { current, last, offset } = seoListPagination(counts.total, page);
  const { rows } = await database().query<{ reference: string; reviewed: boolean; created_at: Date; payload: Record<string, string | undefined> & { order?: Order } }>(
    "SELECT reference,reviewed,created_at,payload FROM abnoos_inquiries " + filter + " ORDER BY reviewed,created_at DESC,reference LIMIT $4 OFFSET $5",
    [...args, seoListPageSize, offset],
  );
  const href = "/admin?" + new URLSearchParams({ view: "inquiries", q: search, kind: type, publication: status ?? "", ...(overdue ? { scope: "overdue" } : {}) });
  return <section className="admin-panel inquiry-desk">
    <header className="inquiry-desk__header"><div><h2>صندوق درخواست‌ها</h2><p>{counts.total.toLocaleString("fa-IR")} درخواست مطابق فیلتر</p></div><strong>{counts.unread.toLocaleString("fa-IR")} بررسی‌نشده</strong></header>
    <form className="admin-table-tools inquiry-filters" action="/admin/"><input type="hidden" name="view" value="inquiries" />
      {overdue && <input type="hidden" name="scope" value="overdue" />}
      <input type="search" name="q" defaultValue={search} placeholder="نام، تلفن یا شمارهٔ پیگیری" aria-label="جست‌وجوی درخواست‌ها" />
      <select name="kind" defaultValue={type} aria-label="نوع درخواست"><option value="">همهٔ درخواست‌ها</option>{Object.entries(kinds).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select>
      <select name="publication" defaultValue={reviewed === null ? "" : status} aria-label="وضعیت بررسی"><option value="">همهٔ وضعیت‌ها</option><option value="new">بررسی‌نشده</option><option value="reviewed">بررسی‌شده</option></select>
      <button className="admin-primary">اعمال فیلتر</button>
    </form>
    {overdue && <p>در انتظار بررسی بیش از ۲۴ ساعت · <a href="/admin/?view=inquiries">نمایش همهٔ درخواست‌ها</a></p>}
    {rows.length ? <ul>{rows.map((entry) => (
    <li key={entry.reference}>
      <details data-kind={entry.payload.kind}>
        <summary>
          <span className="inquiry-desk__kind"><Icon name={entry.payload.order ? "doc" : "mail"} /></span><span className="inquiry-desk__identity"><strong>{entry.payload.name}</strong><small>{kinds[entry.payload.kind ?? ""]}</small></span>
          <bdi className="inquiry-desk__reference">{entry.reference}</bdi>
          <span className="inquiry-desk__status" data-reviewed={entry.reviewed}>{entry.reviewed ? "بررسی‌شده" : "جدید"}</span>
          <Icon className="inquiry-desk__chevron" name="chevron" aria-hidden="true" size={16} />
        </summary>
        <div className="inquiry-desk__details">
        <section className="inquiry-desk__sheet">
        <h3><Icon name="user" aria-hidden="true" size={18} />اطلاعات درخواست</h3>
        <dl className="admin-facts">
          <div><dt>زمان ثبت</dt><dd>{dates.format(entry.created_at)}</dd></div>
          <div><dt>تلفن</dt><dd><bdi>{entry.payload.phone}</bdi></dd></div>
          {entry.payload.email && <div><dt>ایمیل</dt><dd><bdi>{entry.payload.email}</bdi></dd></div>}
          {entry.payload.company && <div><dt>شرکت</dt><dd>{entry.payload.company}</dd></div>}
          {entry.payload.product && <div><dt>کالا</dt><dd><bdi>{entry.payload.product}</bdi></dd></div>}
          {entry.payload.capacity && <div><dt>ظرفیت</dt><dd>{entry.payload.capacity}</dd></div>}
        </dl>
        </section>
        {entry.payload.order ? <section className="inquiry-desk__sheet">
          <h3><Icon name="doc" aria-hidden="true" size={18} />اقلام پیش‌فاکتور</h3>
          <div className="inquiry-desk__lines" role="region" aria-label="جدول اقلام پیش‌فاکتور" tabIndex={0}>
          <table><thead><tr><th>کالا</th><th>تعداد</th><th>مبلغ ردیف (ریال)</th></tr></thead><tbody>
            {entry.payload.order.lines.map((line) => <tr key={line.slug}><td>{line.name}</td><td>{line.qty.toLocaleString("fa-IR")}</td><td>{(line.qty * line.price * 10).toLocaleString("fa-IR")}</td></tr>)}
          </tbody><tfoot><tr><th colSpan={2}>مبلغ نهایی پیش‌فاکتور</th><td>{Math.round(entry.payload.order.total * 10).toLocaleString("fa-IR")}</td></tr></tfoot></table>
          </div>
        </section> : <section className="inquiry-desk__sheet">
          <h3><Icon name="mail" aria-hidden="true" size={18} />پیام مشتری</h3>
          <p className="inquiry-desk__message">{entry.payload.message?.trim() || "پیامی ثبت نشده است."}</p>
        </section>}
        <footer className="inquiry-desk__footer">
          <small><bdi>{entry.reference}</bdi></small>
          {entry.reviewed ? <span>بررسی شده</span> : <form action={reviewInquiry.bind(null, entry.reference)}><button className="admin-primary">علامت‌گذاری به‌عنوان بررسی‌شده</button></form>}
        </footer>
        </div>
      </details>
    </li>
    ))}</ul> : <p className="admin-empty">درخواستی مطابق فیلتر پیدا نشد.</p>}
    <SeoListPager current={current} last={last} href={href} />
  </section>;
}
