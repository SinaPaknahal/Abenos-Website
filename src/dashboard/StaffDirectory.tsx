import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can, roleLabels, type Role } from "./permissions";
import { manageStaff } from "./actions";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { createStaffAccount, deleteStaffAccount } from "./staffActions";
import { redirect } from "next/navigation";
import { readStoreSettings } from "@/site/storeControl.server";
import { salesOpen } from "@/site/storeControl";

const dates = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran",
});

export async function StaffDirectory() {
  const viewer = await currentStaff();
  if (!viewer || !can(viewer.role, "staff")) redirect("/admin");
  const { rows } = await database().query<{ username: string; role: Role; active: boolean; last_login: Date | null; last_logout: Date | null; sessions: number; weekly_actions: number }>(
    `SELECT u.username, u.role, u.active, u.last_login,
        (SELECT max(happened_at) FROM abnoos_audit WHERE actor=u.username AND action='logout') AS last_logout,
        (SELECT count(*)::int FROM abnoos_staff_sessions WHERE username=u.username AND expires_at>now()) AS sessions,
        (SELECT count(*)::int FROM abnoos_audit WHERE actor=u.username AND action NOT IN ('login','logout') AND happened_at>=now()-interval '7 days') AS weekly_actions
      FROM abnoos_staff u ORDER BY u.username`
  );
  return <div className="admin-workflow">
    <section className="admin-panel">
      <h2>افزودن پشتیبان</h2>
      <form className="admin-team-create" action={createStaffAccount}>
        <label>نام کاربری<input name="username" required pattern="[a-z][a-z0-9.]{2,63}" dir="ltr" autoComplete="off" /></label>
        <label>رمز اولیه<input name="password" type="password" minLength={12} maxLength={256} required autoComplete="new-password" /></label>
        <label>نقش<select name="role"><option value="PRODUCT_SUPPORT">پشتیبان محصول</option><option value="SEO_SPECIALIST">متخصص سئو</option></select></label>
        <button className="admin-primary">افزودن حساب</button>
      </form>
    </section>
    <ul className="admin-team-list admin-team-roster">{rows.map((entry) => (
    <li key={entry.username}>
      <div className="admin-team-list__head"><span className="admin-team-avatar"><Icon name={entry.role === "SUPER_ADMIN" ? "shield" : "user"} /></span><div><strong><bdi>{entry.username}</bdi></strong><p>{roleLabels[entry.role]}</p></div><small data-active={entry.active}>{entry.active ? "فعال" : "غیرفعال"}</small></div>
      <dl className="admin-facts">
        <div><dt>آخرین ورود</dt><dd>{entry.last_login ? dates.format(entry.last_login) : "ثبت نشده"}</dd></div>
        <div><dt>آخرین خروج ثبت‌شده</dt><dd>{entry.last_logout ? dates.format(entry.last_logout) : "ثبت نشده"}</dd></div>
        <div><dt>نشست معتبر</dt><dd>{entry.sessions.toLocaleString("fa-IR")}</dd></div>
        <div><dt>فعالیت ثبت‌شده در ۷ روز</dt><dd>{entry.weekly_actions.toLocaleString("fa-IR")}</dd></div>
      </dl>
      <div className="admin-team-tools"><Link href={"/admin?view=audit&actor=" + encodeURIComponent(entry.username)}>گزارش فعالیت ←</Link>
      <details className="admin-team-more"><summary aria-label={"مدیریت حساب " + entry.username} title="مدیریت حساب"><Icon name="menu" size={18} aria-hidden="true" /></summary><div className="admin-team-more__actions">
      <form className="admin-staff-actions" action={manageStaff}>
        <input type="hidden" name="username" value={entry.username} />
        {entry.role !== "SUPER_ADMIN" && <button name="action" value={entry.active ? "deactivate" : "activate"}>{entry.active ? "غیرفعال‌کردن" : "فعال‌کردن"}</button>}
        <button name="action" value="revoke">پایان نشست‌ها</button>
      </form>
      {entry.role !== "SUPER_ADMIN" && <details className="admin-team-delete">
        <summary>حذف حساب</summary>
        <form action={deleteStaffAccount}>
          <input type="hidden" name="username" value={entry.username} />
          <label><input type="checkbox" name="confirm" value="yes" required /> حذف دائمی این حساب را تأیید می‌کنم</label>
          <button type="submit">حذف دائمی</button>
        </form>
      </details>}</div></details></div>
    </li>
  ))}</ul></div>;
}

const actionLabels: Record<string, string> = {
  login: "ورود", logout: "خروج", "staff.create": "افزودن پشتیبان", "staff.delete": "حذف حساب", "journal.publish": "انتشار مطلب", "proforma.settings": "تنظیمات پیش‌فاکتور", "product.create": "ایجاد محصول", "product.update": "ویرایش محصول",
  "seo.update": "ویرایش سئو", "inventory.update": "تغییر موجودی", "staff.activate": "فعال‌کردن حساب",
  "inquiry.review": "بررسی درخواست", "price.update": "تغییر قیمت", "store.update": "تنظیمات فروشگاه", "staff.password.change": "تغییر رمز",
  "staff.deactivate": "غیرفعال‌کردن حساب", "staff.revoke": "پایان نشست‌ها",
};
const auditNumber = new Intl.NumberFormat("fa-IR");
const auditDay = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  month: "short", day: "numeric", timeZone: "UTC",
});
const auditKinds = [
  ["login", "ورودها"], ["logout", "خروج‌ها"], ["operation", "عملیات"],
] as const;

export async function AuditLog({ actor, period, kind, before, role }: {
  actor?: string; period?: string; kind?: string; before?: string; role?: string;
}) {
  const viewer = await currentStaff();
  if (!viewer || !can(viewer.role, "audit")) redirect("/admin");
  const days = period === "30" ? 30 : 7;
  const eventKind = auditKinds.find(([value]) => value === kind)?.[0] ?? null;
  const staffRoles = ["SUPER_ADMIN", "PRODUCT_SUPPORT", "SEO_SPECIALIST"] as const;
  const roleFilter = staffRoles.find((value) => value === role) ?? null;
  const cursor = before && /^\d{1,19}$/.test(before) && BigInt(before) <= 9223372036854775807n ? before : null;
  const filters = `happened_at >= (date_trunc('day',now() AT TIME ZONE 'Asia/Tehran') - ($2::int - 1) * interval '1 day') AT TIME ZONE 'Asia/Tehran'
    AND ($1::text IS NULL OR actor=$1)
    AND ($3::text IS NULL OR CASE WHEN action IN ('login','logout') THEN action ELSE 'operation' END=$3)
    AND ($4::text IS NULL OR u.role=$4)`;
  const args = [actor ?? null, days, eventKind, roleFilter];
  const [chart, events, logins, users] = await Promise.all([
    database().query<{ day: string; login: number; logout: number; operation: number }>(`
      WITH daily AS (
        SELECT (happened_at AT TIME ZONE 'Asia/Tehran')::date AS day,
          count(*) FILTER (WHERE action='login')::int AS login,
          count(*) FILTER (WHERE action='logout')::int AS logout,
          count(*) FILTER (WHERE action NOT IN ('login','logout'))::int AS operation
        FROM abnoos_audit a LEFT JOIN abnoos_staff u ON u.username=a.actor WHERE ${filters} GROUP BY 1
      )
      SELECT d.day::date::text AS day, coalesce(login,0) AS login,
        coalesce(logout,0) AS logout, coalesce(operation,0) AS operation
      FROM generate_series(
        date_trunc('day',now() AT TIME ZONE 'Asia/Tehran') - ($2::int - 1) * interval '1 day',
        date_trunc('day',now() AT TIME ZONE 'Asia/Tehran'), interval '1 day'
      ) AS d(day) LEFT JOIN daily ON daily.day=d.day::date ORDER BY d.day`, args),
    database().query<{ id: string; actor: string; action: string; resource: string; happened_at: Date; role: Role | null }>(
      `SELECT a.id,actor,action,resource,happened_at,u.role FROM abnoos_audit a LEFT JOIN abnoos_staff u ON u.username=a.actor
       WHERE ${filters} AND ($5::bigint IS NULL OR a.id<$5) ORDER BY a.id DESC LIMIT 26`, [...args, cursor]),
    database().query<{ role: Role | null; total: number }>(
      `SELECT u.role,count(*)::int AS total FROM abnoos_audit a LEFT JOIN abnoos_staff u ON u.username=a.actor
       WHERE ${filters} AND action='login' GROUP BY u.role`, args),
    database().query<{ username: string; role: Role }>("SELECT username,role FROM abnoos_staff ORDER BY username"),
  ]);
  const totals = chart.rows.reduce((sum, day) => ({
    login: sum.login + day.login, logout: sum.logout + day.logout, operation: sum.operation + day.operation,
  }), { login: 0, logout: 0, operation: 0 });
  const max = Math.max(1, ...chart.rows.map((day) => day.login + day.logout + day.operation));
  const rows = events.rows.slice(0, 25);
  const links = new URLSearchParams({ view: "audit", period: String(days) });
  if (actor) links.set("actor", actor);
  if (eventKind) links.set("kind", eventKind);
  if (roleFilter) links.set("scope", roleFilter);
  const userOptions = <>
    <option value="">همهٔ کاربران</option>
    {actor && !users.rows.some(({ username }) => username === actor) && <option value={actor}>{actor}</option>}
    {users.rows.map(({ username, role }) => <option key={username} value={username}>{username} · {roleLabels[role]}</option>)}
  </>;
  return <section className="admin-panel audit-workspace">
    <form className="admin-team-create" method="get" action="/admin/">
      <input type="hidden" name="view" value="audit" />
      <label>کاربر<select name="actor" defaultValue={actor ?? ""}>{userOptions}</select></label>
      <label>بازه<select name="period" defaultValue={days}><option value="7">۷ روز اخیر</option><option value="30">۳۰ روز اخیر</option></select></label>
      <label>نوع فعالیت<select name="kind" defaultValue={eventKind ?? ""}><option value="">همه رویدادها</option>{auditKinds.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>
      <label>نقش حساب<select name="scope" defaultValue={roleFilter ?? ""}><option value="">همهٔ نقش‌ها</option>{staffRoles.map((value) => <option key={value} value={value}>{roleLabels[value]}</option>)}</select></label>
      <button className="admin-primary">اعمال فیلتر</button>
    </form>
    <section className="audit-chart" aria-labelledby="audit-chart-title">
      <h2 id="audit-chart-title">روند روزانهٔ فعالیت</h2>
      <div className="audit-login-roles" aria-label="ورودها به تفکیک نقش فعلی حساب">
        {(roleFilter ? [roleFilter] : staffRoles).map((value) => <span key={value}>{roleLabels[value]} <strong>{auditNumber.format(logins.rows.find((row) => row.role === value)?.total ?? 0)}</strong> ورود</span>)}
        {logins.rows.filter(({ role }) => !role || role === "CUSTOMER").map(({ role, total }) => <span key={role ?? "unknown"}>{role ? roleLabels[role] : "نقش نامشخص"} <strong>{auditNumber.format(total)}</strong> ورود</span>)}
      </div>
      <div className="audit-chart__legend">{auditKinds.map(([key, label]) => <span key={key} data-kind={key}>{label} <strong>{auditNumber.format(totals[key])}</strong></span>)}</div>
      <div className="audit-chart__scroller">
        <ol className="audit-chart__bars" style={{ gridTemplateColumns: `repeat(${days}, minmax(30px, 1fr))` }}>
          {chart.rows.map((day) => {
            const date = auditDay.format(new Date(day.day + "T00:00:00Z"));
            const summary = date + " · " + auditKinds.map(([key, label]) => label + " " + auditNumber.format(day[key])).join("، ");
            return <li key={day.day} title={summary}><span className="sr-only">{summary}</span>
              <div className="audit-chart__track" aria-hidden="true">{auditKinds.map(([key]) => <span key={key} data-kind={key} style={{ blockSize: day[key] / max * 100 + "%" }} />)}</div>
              <small aria-hidden="true">{date}</small>
            </li>;
          })}
        </ol>
      </div>
    </section>
    <section aria-labelledby="audit-events-title">
      <div className="audit-event-heading"><h2 id="audit-events-title">جزئیات رویدادها</h2>
        <form className="audit-user-filter" method="get" action="/admin/">
          {[...links].filter(([key]) => key !== "actor").map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
          <label><span><Icon name="user" size={15} aria-hidden="true" /> کاربر</span><select name="actor" defaultValue={actor ?? ""}>{userOptions}</select></label>
          <button className="admin-primary">فیلتر کاربر</button>
        </form>
      </div>
      {rows.length ? <ol className="audit-event-list">{rows.map((entry) => <li key={entry.id}>
        <div><strong>{actionLabels[entry.action] ?? entry.action}</strong>{entry.resource !== entry.actor && <small><bdi>{entry.resource}</bdi></small>}</div>
        <div><Link href={"/admin?" + new URLSearchParams({ ...Object.fromEntries(links), actor: entry.actor })}><bdi>{entry.actor}</bdi></Link><small>{entry.role ? roleLabels[entry.role] : "نقش نامشخص"}</small></div>
        <time dateTime={entry.happened_at.toISOString()}>{dates.format(entry.happened_at)}</time>
      </li>)}</ol> : <p>در این بازه رویدادی با این فیلترها ثبت نشده است.</p>}
      <nav className="audit-pagination" aria-label="مرور رویدادها">
        {cursor && <Link href={"/admin?" + links.toString()}>جدیدترین رویدادها</Link>}
        {events.rows.length > 25 && <Link href={"/admin?" + links.toString() + "&before=" + rows[24].id}>رویدادهای قدیمی‌تر</Link>}
      </nav>
    </section>
  </section>;
}

export async function OperationsWidgets() {
  const open = salesOpen(await readStoreSettings());
  const { rows: [metrics] } = await database().query<{
    staff: number; sessions: number; inquiries: number; quotes: number; activity: number; overdue: number;
  }>(`SELECT
    (SELECT count(*)::int FROM abnoos_staff WHERE active AND role<>'SUPER_ADMIN') AS staff,
    (SELECT count(DISTINCT s.username)::int FROM abnoos_staff_sessions s JOIN abnoos_staff u USING(username) WHERE s.expires_at>now() AND u.active AND u.role<>'SUPER_ADMIN') AS sessions,
    (SELECT count(*)::int FROM abnoos_inquiries WHERE NOT reviewed AND payload->>'kind'<>'proforma') AS inquiries,
    (SELECT count(*)::int FROM abnoos_inquiries WHERE NOT reviewed AND payload->>'kind'='proforma') AS quotes,
    (SELECT count(*)::int FROM abnoos_audit WHERE happened_at >= now() - interval '24 hours') AS activity,
    (SELECT count(*)::int FROM abnoos_inquiries WHERE NOT reviewed AND created_at < now() - interval '24 hours') AS overdue`);
  const widgets = [
    ["پشتیبان‌های فعال", metrics.staff, "staff"],
    ["پشتیبان با نشست معتبر", metrics.sessions, "staff"],
    ["استعلام بررسی‌نشده", metrics.inquiries, "inquiries&publication=new"],
    ["پیش‌فاکتور بررسی‌نشده", metrics.quotes, "inquiries&publication=new&kind=proforma"],
    ["درخواست در انتظار بررسی بیش از ۲۴ ساعت", metrics.overdue, "inquiries&publication=new&scope=overdue"],
    ["رویدادهای ۲۴ ساعت اخیر", metrics.activity, "audit"],
  ] as const;
  return <section className="admin-command" aria-label="نظارت سایت">
    <div className="admin-command__status">
      <h2>نظارت سایت و پشتیبانی</h2>
      <Link href="/admin?view=control"><span aria-hidden="true" data-open={open} /> فروش آنلاین {open ? "باز است" : "متوقف است"}</Link>
    </div>
    <div className="admin-command__metrics">{widgets.map(([label, count, view]) =>
      <Link key={label} href={"/admin?view=" + view}><span>{label}</span><strong>{count.toLocaleString("fa-IR")}</strong><Icon name="chevron" size={16} /></Link>
    )}</div>
  </section>;
}
