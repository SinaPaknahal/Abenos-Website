import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { fulfillmentStates, paymentStates, type OrderOperations } from "./orderOperations";
import { reviewInquiry, saveOrderOperations } from "./inquiryActions";
import { Icon } from "@/components/ui";
import type { Order } from "@/store/account";
import { SeoListPager, seoListPageSize, seoListPagination } from "./SeoListPager";

const dates = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short",
});
const kinds: Record<string, string> = { quote: "استعلام قیمت", tech: "پرسش فنی", consult: "مشاوره", proforma: "پیش‌فاکتور" };

export async function InquiryDesk({ page, q, kind, status, overdue = false, orders = false, payments = false, proformas = false }: { page?: string; q?: string; kind?: string; status?: string; overdue?: boolean; orders?: boolean; payments?: boolean; proformas?: boolean }) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, payments ? "orderPayments" : "products")) return null;
  const search = (q ?? "").trim().slice(0, 100);
  const view = payments ? "payments" : orders ? "orders" : proformas ? "proformas" : "inquiries";
  const type = orders || proformas ? "proforma" : kind && Object.hasOwn(kinds, kind) ? kind : "";
  const reviewed = status === "new" ? false : status === "reviewed" ? true : null;
  const paymentFilter = payments && status && Object.hasOwn(paymentStates, status) ? status : "";
  const filter = `WHERE ($1='' OR payload->>'kind'=$1) AND ($2::boolean IS NULL OR reviewed=$2)
    AND ($4 = '' OR COALESCE(payload#>>'{operations,payment}','unpaid')=$4)
    AND strpos(lower(concat_ws(' ',reference,payload->>'name',payload->>'phone')),lower($3))>0
    ${view === "orders" || proformas ? "AND jsonb_typeof(payload->'order')='object' AND (COALESCE(payload#>>'{operations,shipping}','pending') " + (proformas ? "=" : "<>") + " 'pending')" : ""}
    ${overdue ? "AND NOT reviewed AND created_at < now() - interval '24 hours'" : ""}`;
  const args = [type, payments ? null : reviewed, search, paymentFilter];
  const { rows: [counts] } = await database().query<{ total: number; unread: number }>(
    "SELECT count(*)::int AS total, count(*) FILTER (WHERE NOT reviewed)::int AS unread FROM abnoos_inquiries " + filter, args,
  );
  const { current, last, offset } = seoListPagination(counts.total, page);
  const { rows } = await database().query<{ reference: string; reviewed: boolean; created_at: Date; payload: Record<string, string | undefined> & { order?: Order; operations?: OrderOperations } }>(
    "SELECT reference,reviewed,created_at,payload FROM abnoos_inquiries " + filter + " ORDER BY reviewed,created_at DESC,reference LIMIT $5 OFFSET $6",
    [...args, seoListPageSize, offset],
  );
  const href = "/admin?" + new URLSearchParams({ view, q: search, kind: type, publication: status ?? "", ...(overdue ? { scope: "overdue" } : {}) });
  function operationsForm(entry: (typeof rows)[number], payments: boolean) {
    return <form className="inquiry-operations-form" action={saveOrderOperations.bind(null, entry.reference, payments ? "payments" : "orders")}>
      <label>وضعیت<select name="state" defaultValue={payments ? entry.payload.operations?.payment ?? "unpaid" : entry.payload.operations?.shipping ?? "confirmed"}>
        {Object.entries(payments ? paymentStates : fulfillmentStates).filter(([key]) => payments || key !== "pending").map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      {payments ? <>
        <label>مبلغ ثبت‌شده (ریال)<input name="amount" inputMode="numeric" pattern="[0-9]{1,14}" defaultValue={entry.payload.operations?.amount ?? 0} /></label>
        <label>شمارهٔ رسید یا پیگیری<input name="receipt" maxLength={100} defaultValue={entry.payload.operations?.receipt} /></label>
      </> : <>
        <label>کد رهگیری ارسال<input name="tracking" maxLength={100} defaultValue={entry.payload.operations?.tracking} /></label>
        <label>روش ارسال و یادداشت<input name="note" maxLength={500} defaultValue={entry.payload.operations?.shippingNote} /></label>
      </>}
      <button type="submit" className="admin-primary">ذخیره وضعیت</button>
    </form>;
  }

  return <section className="admin-panel inquiry-desk" data-payments={payments || undefined}>
    <header className="inquiry-desk__header"><div><h2>{payments ? "مدیریت پرداخت‌ها" : orders ? "سفارش‌ها" : proformas ? "پیش‌فاکتورها" : "صندوق درخواست‌ها"}</h2><p>{counts.total.toLocaleString("fa-IR")} درخواست مطابق فیلتر</p>{orders && <p>{payments ? "وضعیت از پروندهٔ ذخیره‌شده خوانده می‌شود. برای واریز یا بازپرداخت خارج از درگاه، رسید را دستی ثبت کنید." : "ارسال و آماده‌سازی سفارش‌های مبتنی بر پیش‌فاکتور را پیگیری کنید."}</p>}</div>{!payments && <strong>{counts.unread.toLocaleString("fa-IR")} بررسی‌نشده</strong>}</header>
    <form className="admin-table-tools inquiry-filters" action="/admin/"><input type="hidden" name="view" value={view} />
      {overdue && <input type="hidden" name="scope" value="overdue" />}
      <input type="search" name="q" defaultValue={search} placeholder="نام، تلفن یا شمارهٔ پیگیری" aria-label="جست‌وجوی درخواست‌ها" />
      {!orders && !proformas && <select name="kind" defaultValue={type} aria-label="نوع درخواست"><option value="">همهٔ درخواست‌ها</option>{Object.entries(kinds).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select>}
      {payments ? <select name="publication" defaultValue={paymentFilter} aria-label="وضعیت پرداخت"><option value="">همهٔ وضعیت‌های پرداخت</option>{Object.entries(paymentStates).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select> : <select name="publication" defaultValue={reviewed === null ? "" : status} aria-label="وضعیت بررسی"><option value="">همهٔ وضعیت‌ها</option><option value="new">بررسی‌نشده</option><option value="reviewed">بررسی‌شده</option></select>}
      <button className="admin-primary">اعمال فیلتر</button>
    </form>
    {overdue && <p>در انتظار بررسی بیش از ۲۴ ساعت · <a href="/admin/?view=inquiries">نمایش همهٔ درخواست‌ها</a></p>}
    {rows.length ? <ul>{rows.map((entry) => (
    <li key={entry.reference}>
      <details data-kind={entry.payload.kind}>
        <summary>
          <span className="inquiry-desk__kind"><Icon name={entry.payload.order ? "doc" : "mail"} /></span><span className="inquiry-desk__identity"><strong>{entry.payload.name}</strong><small>{kinds[entry.payload.kind ?? ""]}</small></span>
          <bdi className="inquiry-desk__reference">{entry.reference}</bdi>
          <span className="inquiry-desk__status" data-reviewed={payments ? entry.payload.operations?.payment === "paid" : entry.reviewed}>{payments ? paymentStates[entry.payload.operations?.payment ?? "unpaid"] : entry.reviewed ? "بررسی‌شده" : "جدید"}</span>
          {orders && !payments && entry.payload.order && <small>{fulfillmentStates[entry.payload.operations?.shipping ?? "pending"]}</small>}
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
        {orders && entry.payload.order && <section className="inquiry-desk__sheet">
          <h3>{payments ? "خلاصهٔ پرداخت" : "پیگیری ارسال"}</h3>
          {payments && <dl className="admin-facts">
            <div><dt>وضعیت</dt><dd>{paymentStates[entry.payload.operations?.payment ?? "unpaid"]}</dd></div>
            <div><dt>مبلغ ثبت‌شده (ریال)</dt><dd>{(entry.payload.operations?.amount ?? 0).toLocaleString("fa-IR")}</dd></div>
            <div><dt>شمارهٔ رسید</dt><dd><bdi>{entry.payload.operations?.receipt || "—"}</bdi></dd></div>
          </dl>}
          {payments ? <details className="inquiry-payment-edit"><summary>ثبت یا اصلاح رسید دستی</summary>{operationsForm(entry, true)}</details> : operationsForm(entry, false)}
        </section>}

        {proformas && <form action={saveOrderOperations.bind(null, entry.reference, "proformas")}><button className="admin-primary">تأیید و انتقال به سفارش‌ها</button></form>}
        {!payments && <footer className="inquiry-desk__footer">
          <small><bdi>{entry.reference}</bdi></small>
          {entry.reviewed ? <span>بررسی شده</span> : <form action={reviewInquiry.bind(null, entry.reference, view)}><button className="admin-primary">علامت‌گذاری به‌عنوان بررسی‌شده</button></form>}
        </footer>}
        </div>
      </details>
    </li>
    ))}</ul> : <p className="admin-empty">درخواستی مطابق فیلتر پیدا نشد.</p>}
    <SeoListPager current={current} last={last} href={href} />
  </section>;
}
