import Link from "next/link";
import { database } from "@/site/catalogue.server";
import { saveSeoRecord } from "./seoRecordsActions";
import { PersianDatePicker } from "./PersianDatePicker";
import { SeoListPager, seoListPagination, seoListPageSize } from "./SeoListPager";
import { Icon } from "@/components/ui";
import { publishedSeoEntries } from "@/site/seoInventory.server";

type RecordFields = { title: string; target: string; notes: string; date: string; cluster: string; intent: string; status: string; priority: string };
const statuses = { open: "در انتظار", working: "در حال انجام", done: "انجام شده" };
const keywordStatuses = { open: "هنوز شروع نشده", working: "در حال بهینه‌سازی", done: "بهینه‌سازی انجام شد" };
const priorities = { normal: "عادی", high: "زیاد", low: "کم" };
const intents = { "": "تعیین نشده", informational: "اطلاعاتی", commercial: "بررسی خرید", transactional: "خرید", navigational: "یافتن سایت یا صفحه" };
const time = new Intl.DateTimeFormat("fa-IR", { timeStyle: "short", timeZone: "Asia/Tehran" });
const eventDay = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "full", timeZone: "Asia/Tehran" });
const numbers = new Intl.NumberFormat("fa-IR");
const actionLabels: Record<string, string> = { "seo.update": "ویرایش سئو", "seo.keywords": "ویرایش کلمهٔ کلیدی", "seo.tasks": "ویرایش وظیفه",
  "seo.project.publish": "انتشار پروژه", "seo.project.edit": "ویرایش پروژه", "seo.project.delete": "حذف پروژه" };
const dueDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "medium", timeZone: "UTC" });

export async function SeoRecords({ kind, edit, q, page, eventType }: { kind: "keywords" | "tasks" | "calendar" | "history"; edit?: string; q?: string; page?: string; eventType?: string }) {
  if (kind === "history") {
    const search = (q ?? "").trim().slice(0, 120);
    const filter = eventType && Object.hasOwn(actionLabels, eventType) ? eventType : "";
    const labels = Object.keys(actionLabels).filter((action) => actionLabels[action].includes(search));
    const predicate = `WHERE action LIKE 'seo.%' AND ($1 = '' OR action = $1)
      AND ($2 = '' OR strpos(lower(actor), lower($2)) > 0 OR strpos(lower(resource), lower($2)) > 0
      OR strpos(lower(action), lower($2)) > 0 OR action = ANY($3::text[]))`;
    const args = [filter, search, labels];
    const { rows: [total] } = await database().query<{ count: number }>("SELECT count(*)::int AS count FROM abnoos_audit " + predicate, args);
    const { current, last, offset } = seoListPagination(total.count, page);
    const { rows: events } = await database().query<{ actor: string; action: string; resource: string; happened_at: Date; id: string }>(
      "SELECT id, actor, action, resource, happened_at FROM abnoos_audit " + predicate + " ORDER BY happened_at DESC, id DESC LIMIT $4 OFFSET $5",
      [...args, seoListPageSize, offset],
    );
    const groups = new Map<string, typeof events>();
    for (const event of events) {
      const day = eventDay.format(event.happened_at);
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day)?.push(event);
    }
    const href = "/admin?view=seo&" + new URLSearchParams({ scope: "history", q: search, kind: filter });
    return <section className="admin-panel seo-history">
      <header className="seo-workspace__hero"><div><h2>تاریخچهٔ تغییرات سئو</h2><p>{numbers.format(total.count)} رویداد مطابق فیلتر</p></div><Icon name="clock" size={32} /></header>
      <form className="admin-table-tools" action="/admin/"><input type="hidden" name="view" value="seo" /><input type="hidden" name="scope" value="history" />
        <input type="search" name="q" defaultValue={search} maxLength={120} aria-label="جست‌وجوی رویدادها" placeholder="کاربر، شناسه یا عنوان تغییر" />
        <select name="kind" defaultValue={filter} aria-label="نوع تغییر"><option value="">همهٔ رویدادها</option>{Object.entries(actionLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
        <button className="admin-primary">جست‌وجو</button>
      </form>
      {events.length ? Array.from(groups, ([day, entries]) => <section key={day} className="seo-history__day"><h3>{day}</h3>
        <ol>{entries.map((event) => <li key={event.id}><div><strong>{actionLabels[event.action] ?? event.action}</strong><small>شناسه <bdi>{event.resource}</bdi></small></div><div><bdi>{event.actor}</bdi><time dateTime={event.happened_at.toISOString()}>{time.format(event.happened_at)}</time></div></li>)}</ol></section>) : <p>رویدادی برای نمایش پیدا نشد.</p>}
      <SeoListPager current={current} last={last} href={href} />
    </section>;
  }
  const keywords = kind === "keywords";
  const targets = new Map((keywords ? await publishedSeoEntries() : []).map((entry) => [entry.path, entry]));
  const calendar = kind === "calendar";
  const source = keywords ? "keywords" : "tasks";
  const base = "/admin?view=seo&scope=" + kind;
  const { rows } = await database().query<{ records: Record<string, RecordFields> }>(
    "SELECT settings->($1::text) AS records FROM abnoos_store_control WHERE singleton", [keywords ? "seoKeywords" : "seoTasks"],
  );
  const records = rows[0]?.records ?? {};
  const picked = edit && Object.hasOwn(records, edit) ? records[edit] : undefined;
  const search = (q ?? "").trim().slice(0, 120);
  const items = Object.entries(records).filter(([, item]) =>
    (!calendar || item.date) && [item.title, item.target, item.cluster].some((value) => value.includes(search)),
  ).sort(([, a], [, b]) => calendar ? a.date.localeCompare(b.date) : a.title.localeCompare(b.title, "fa"));
  const duplicateTargets = new Map<string, Set<string>>();
  if (keywords) for (const { title, target } of Object.values(records)) {
    if (!target) continue;
    const term = title.trim().toLocaleLowerCase("fa");
    if (!duplicateTargets.has(term)) duplicateTargets.set(term, new Set());
    duplicateTargets.get(term)?.add(target);
  }
  const selectOptions = (options: Record<string, string>) => Object.entries(options).map(([key, label]) => <option key={key} value={key}>{label}</option>);
  return <div className="seo-workspace seo-records">
    {keywords && <header className="seo-workspace__hero"><div><h2>نقشهٔ کلمات کلیدی</h2><p>عبارت جست‌وجو را ثبت کنید و در «صفحهٔ هدف» نشانی صفحه‌ای را انتخاب کنید که باید پاسخ آن جست‌وجو را بدهد. سپس از فهرست، «ویرایش سئوی صفحهٔ هدف» را بزنید و عنوان و توضیح صفحه را به‌روز کنید.</p></div></header>}
    {!keywords && <header className="seo-workspace__hero"><div><h2>{calendar ? "تقویم سئو" : "برنامهٔ کار سئو"}</h2><p>مثلاً «تکمیل توضیح متای محصول» را با مسیر صفحه، اولویت و سررسید ثبت کنید و وضعیتش را تا پایان کار به‌روز کنید.</p></div></header>}
    {!keywords && <nav className="seo-links" aria-label="پیگیری وظایف"><Link href="/admin?view=seo&scope=tasks">وظایف</Link><Link href="/admin?view=seo&scope=calendar">تقویم سررسیدها</Link></nav>}
    {!calendar && <form className="admin-editor admin-panel seo-records__form" action={saveSeoRecord.bind(null, source)}>
      <h2>{picked ? "ویرایش" : "افزودن"} {keywords ? "کلمهٔ کلیدی" : "وظیفهٔ سئو"}</h2>
      {picked && <input type="hidden" name="id" value={edit} />}
      <label>{keywords ? "عبارت هدف" : "عنوان وظیفه"}<input name="title" defaultValue={picked?.title} maxLength={150} required /></label>
      <label>صفحهٔ هدف<input name="target" dir="ltr" defaultValue={picked?.target} maxLength={300} placeholder={keywords ? "/products/industrial-ro/" : "/products/"} list={keywords ? "keyword-targets" : undefined} />
        {keywords && <small>مثلاً برای «دستگاه آب‌شیرین‌کن صنعتی»، صفحهٔ همان دستگاه را انتخاب کنید.</small>}
      </label>
      {keywords && <datalist id="keyword-targets">{Array.from(targets.values(), ({ path, name }) => <option key={path} value={path} label={name} />)}</datalist>}
      {keywords ? <>
        <label>خوشهٔ موضوعی<input name="cluster" defaultValue={picked?.cluster} maxLength={120} /></label>
        <label>هدف جست‌وجو<select name="intent" defaultValue={picked?.intent}>{selectOptions(intents)}</select></label>
      </> : <PersianDatePicker initial={picked?.date} today={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date())} />}
      <label>اولویت<select name="priority" defaultValue={picked?.priority ?? "normal"}>{selectOptions(priorities)}</select></label>
      <label>{keywords ? "وضعیت کار سئو" : "وضعیت"}<select name="status" defaultValue={picked?.status}>{selectOptions(keywords ? keywordStatuses : statuses)}</select>
        {keywords && <small>این وضعیت را برای پیگیری کار خودتان تغییر دهید. وضعیت ایندکس یا رتبهٔ گوگل جداست.</small>}
      </label>
      <label>یادداشت<textarea name="notes" defaultValue={picked?.notes} maxLength={2000} rows={3} /></label>
      <div className="seo-links"><button className="admin-primary">ذخیره</button>{picked && <Link href={base}>انصراف</Link>}</div>
    </form>}
    <section className={keywords ? "admin-panel seo-list seo-keywords" : "admin-panel seo-list seo-task-records"}>
      <h2>{calendar ? "تقویم سررسید وظایف" : keywords ? "کلمات کلیدی" : "وظایف سئو"}</h2>
      <p>{calendar ? "سررسید کارهای ثبت‌شده در وظایف سئو را اینجا دنبال کنید." : keywords ? "عبارت هدف هر صفحه را ثبت کنید تا مشخص شود کدام صفحه روی هر موضوع کار می‌کند." : "کارهای بهینه‌سازی را ثبت کنید و وضعیت و سررسیدشان را پیگیری کنید."}</p>
      <form className="admin-table-tools" action="/admin/"><input type="hidden" name="view" value="seo" /><input type="hidden" name="scope" value={kind} />
        <input type="search" name="q" defaultValue={search} aria-label="جست‌وجو در فهرست" maxLength={120} /><button className="admin-primary">جست‌وجو</button>
      </form>
      {items.length && keywords ? <ul>{items.map(([id, item]) => {
        const path = item.target && item.target !== "/" ? item.target.replace(/\/$/, "") + "/" : item.target;
        const target = targets.get(path);
        const editor = target && "/admin?view=seo&scope=" + target.type + "&edit=" + encodeURIComponent(target.edit);
        return <li key={id} className="seo-keyword-card">
          <div className="seo-keyword-card__term"><small>عبارت هدف</small><strong>{item.title}</strong>
            <div className="seo-keyword-card__tags"><span>{keywordStatuses[item.status as keyof typeof keywordStatuses]}</span>{item.cluster && <span>{item.cluster}</span>}{item.intent && <span>{intents[item.intent as keyof typeof intents]}</span>}</div>
            {(duplicateTargets.get(item.title.trim().toLocaleLowerCase("fa"))?.size ?? 0) > 1 && <small>این عبارت برای چند صفحه ثبت شده است.</small>}
          </div>
          <div className="seo-keyword-card__target"><small>صفحهٔ هدف</small>
            {target ? <><a href={target.path} target="_blank" rel="noopener noreferrer">{target.name} ↗</a><small><bdi>{target.path}</bdi></small></> : <strong>{item.target ? "صفحهٔ منتشرشده‌ای با این مسیر پیدا نشد" : "صفحهٔ هدف انتخاب نشده"}</strong>}
          </div>
          <div className="seo-keyword-card__actions">{editor && <Link className="admin-primary" href={editor}>ویرایش سئوی صفحهٔ هدف ←</Link>}
            <Link href={base + "&edit=" + encodeURIComponent(id)}>ویرایش کلمه</Link>
          </div>
        </li>;
      })}</ul> : items.length ? <ul>{items.map(([id, item]) => <li key={id} className="seo-task-card">
        <div className="seo-catalogue__item"><span aria-hidden="true"><Icon name="edit" /></span><div><strong>{item.title}</strong>
          {item.target && <small><bdi>{item.target}</bdi></small>}</div></div>
        <div className="seo-task-card__meta"><span className="seo-task-card__status" data-state={item.status}>{statuses[item.status as keyof typeof statuses]}</span>
          <small>اولویت {priorities[item.priority as keyof typeof priorities] ?? priorities.normal}</small>
          {item.date && Number.isFinite(Date.parse(item.date)) && <time dateTime={item.date}><Icon name="clock" size={14} />{dueDate.format(new Date(item.date))}</time>}
        </div>
        <Link href={"/admin?view=seo&scope=" + source + "&edit=" + encodeURIComponent(id)}>ویرایش وظیفه ←</Link>
      </li>)}</ul> : <p>موردی برای نمایش وجود ندارد.</p>}
    </section>
  </div>;
}
