import { uploadEditorialImages } from '@/site/editorialImages.server';
import { Icon } from "@/components/ui";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { database } from "@/site/catalogue.server";
import type { JournalPost } from "@/site/journal.server";
import { journalHeadings } from "@/site/journalSections";
import { JournalMediaFields } from "./JournalMediaFields";
import { EditorialRowActions } from "./EditorialRowActions";

const deskPath = "/admin?view=content";

async function saveArticle(existingSlug: string | null, originalEditorial: JournalPost["editorial"], form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "journal")) redirect("/admin");
  const operation = form.get("operation");
  const published = operation === "publish" || operation === "update";
  const back = deskPath + (existingSlug ? "&edit=" + encodeURIComponent(existingSlug) : "");
  if ((operation !== "draft" && !published) || (operation === "update" && !existingSlug)) redirect(back + "&error=input");
  const title = String(form.get("title") ?? "").trim();
  const intro = String(form.get("intro") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  if (!title || (published && (!intro || !body)) || title.length > 150 || intro.length > 350 || body.length > 20000)
    redirect(back + "&error=input");

  const file = form.get("image");
  let image: Buffer | null = null;
  let mime: string | null = null;
  if (file instanceof File && file.size) {
    if (file.size > 750_000) redirect(back + "&error=input");
    image = Buffer.from(await file.arrayBuffer());
    if (image.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) mime = "image/jpeg";
    else if (image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) mime = "image/png";
    else if (image.toString("ascii", 0, 4) === "RIFF" && image.toString("ascii", 8, 12) === "WEBP") mime = "image/webp";
    if (!mime) redirect(back + "&error=input");
  }
  const readableTitle = title.normalize("NFKC").toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu, "-").slice(0, 80).replace(/^-+|-+$/g, "");
  const slug = existingSlug ?? (readableTitle || "article") + "-" + randomUUID().slice(0, 8);
  const sources = String(form.get("sources") ?? "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
  if (sources.length > 10 || sources.some((value) => {
    try { const url = new URL(value); return value.length > 500 || !["http:", "https:"].includes(url.protocol) || !!url.username || !!url.password; }
    catch { return true; }
  })) redirect(back + "&error=input");
  const headings = journalHeadings(body);
  const imageFields = (src: string, prefix: string, index: number) => ({
    src,
    alt: String(form.get(prefix + "Alt-" + index) ?? "").trim().slice(0, 180) || title,
    section: headings.indexOf(String(form.get(prefix + "Section-" + index) ?? "")) + 1,
  });
  const retained = (originalEditorial?.images ?? []).flatMap(({ src }, index) =>
    form.has("removeGallery-" + index) ? [] : [imageFields(src, "existing", index)]);
  const uploaded = await uploadEditorialImages(form);
  if (!uploaded) redirect(back + "&error=input");
  const editorial = { sources, images: [...retained, ...uploaded.map((src, index) => imageFields(src, "new", index))] };
  if (editorial.images.length > 30) redirect(back + "&error=input");
  const values = [slug, title, intro, body, image, mime, published, staff.username];
  const result = existingSlug
    ? await database().query(`WITH edited AS (
        UPDATE abnoos_journal SET title=$2,intro=$3,body=$4,image=coalesce($5,image),mime=coalesce($6,mime),published=$7,
        editorial=$10::jsonb
        WHERE slug=$1 AND (${operation === "update" ? "published" : "NOT published"})
          AND editorial IS NOT DISTINCT FROM $11::jsonb RETURNING slug
      ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $8,$9,slug FROM edited`,
      [...values, operation === "publish" ? "journal.publish" : operation === "draft" ? "journal.draft" : "journal.edit", editorial, originalEditorial ?? null])
    : await database().query(`WITH created AS (
        INSERT INTO abnoos_journal(slug,title,intro,body,image,mime,published,editorial) VALUES ($1,$2,$3,$4,$5,$6,$7,$10) RETURNING slug
      ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $8,$9,slug FROM created`,
      [...values, published ? "journal.publish" : "journal.draft", editorial]);
  if (!result.rowCount) redirect(back + "&error=input");
  revalidatePath("/journal/");
  revalidatePath("/journal/" + slug + "/");
  revalidatePath("/sitemap.xml");
  redirect(deskPath + "&edit=" + encodeURIComponent(slug) + "&saved=1");
}

async function deleteArticle(slug: string, form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "journal") || form.get("confirm") !== "yes") redirect(deskPath);
  await database().query(`WITH removed AS (
    DELETE FROM abnoos_journal WHERE slug=$1 RETURNING slug
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $2,'journal.delete',slug FROM removed`, [slug, staff.username]);
  revalidatePath("/journal/");
  revalidatePath("/journal/" + slug + "/");
  revalidatePath("/api/journal-image/" + slug);
  revalidatePath("/sitemap.xml");
  redirect(deskPath + "&saved=1");
}

export async function JournalDesk({ edit, q, publication, page }: { edit?: string; q?: string; publication?: string; page?: string }) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "journal")) redirect("/admin");
  const search = (q ?? "").trim().slice(0, 120);
  const state = publication === "draft" ? false : publication === "published" ? true : null;
  const filter = "WHERE strpos(lower(title), lower($1)) > 0 AND ($2::boolean IS NULL OR published = $2)";
  const args = [search, state];
  const { rows: totals } = await database().query<{ count: number }>("SELECT count(*)::int AS count FROM abnoos_journal " + filter, args);
  const total = totals[0].count;
  const last = Math.max(1, Math.ceil(total / 12));
  const current = Math.min(last, Math.max(1, Number.parseInt(page ?? "", 10) || 1));
  const { rows: posts } = await database().query<{ slug: string; title: string; published: boolean; created_at: Date }>(
    "SELECT slug,title,published,created_at FROM abnoos_journal " + filter + " ORDER BY created_at DESC,slug LIMIT 12 OFFSET $3",
    [...args, (current - 1) * 12],
  );
  const listPath = deskPath + "&" + new URLSearchParams({ q: search, publication: publication ?? "" });
  const format = new Intl.NumberFormat("fa-IR");
  const date = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeZone: "Asia/Tehran" });
  const selected = edit ? (await database().query<JournalPost & { published: boolean }>(
    "SELECT slug,title,intro,body,published,image IS NOT NULL AS image,editorial FROM abnoos_journal WHERE slug=$1", [edit]
  )).rows[0] : undefined;
  if (edit && !selected) redirect(deskPath);
  return <section className="admin-panel journal-desk">
    <header className="journal-desk__head"><Icon name="edit" size={24} /><h2>{selected ? "ویرایش مطلب" : "نوشتن مطلب جدید"}</h2></header>
    <form key={selected?.slug ?? "new"} className="admin-editor journal-desk__form" action={saveArticle.bind(null, selected?.slug ?? null, selected?.editorial ?? undefined)}>
      <label>عنوان<input name="title" defaultValue={selected?.title} required maxLength={150} /></label>
      <label>خلاصه<textarea name="intro" defaultValue={selected?.intro} maxLength={350} /></label>
      <JournalMediaFields initialBody={selected?.body ?? ""} images={selected?.editorial?.images ?? []} />
      <label className="journal-desk__cover">
        <span className="journal-cover__visual" aria-hidden="true">
          {selected?.published && selected.image ? <img src={"/api/journal-image/" + encodeURIComponent(selected.slug)} alt="" /> : <Icon name="paperclip" size={24} />}
        </span>
        <span className="journal-cover__copy"><strong>تصویر روی جلد</strong>
          <small>JPG، PNG یا WebP · حداکثر ۷۵۰ کیلوبایت</small>
          {selected?.image && <small>جلد فعلی تا زمان انتخاب تصویر جایگزین حفظ می‌شود.</small>}
        </span>
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>
      <label>لینک منابع، هر نشانی در یک سطر<textarea name="sources" rows={3} defaultValue={selected?.editorial?.sources?.join("\n")} /></label>
      <div className="seo-links">
        {selected?.published ? <button className="admin-primary" name="operation" value="update">ذخیرهٔ تغییرات مطلب منتشرشده</button> : <>
          <button name="operation" value="draft">ذخیرهٔ پیش‌نویس</button>
          <button className="admin-primary" name="operation" value="publish">انتشار عمومی مطلب</button>
        </>}
        {selected && <a href={deskPath}>مطلب جدید</a>}
      </div>
    </form>
    <section className="journal-library" aria-labelledby="journal-library-title">
      <header><h2 id="journal-library-title">مطالب مجله</h2><span>{format.format(total)} مطلب</span></header>
      <form className="admin-table-tools" action="/admin/">
        <input type="hidden" name="view" value="content" />
        <input name="q" type="search" defaultValue={search} maxLength={120} placeholder="جست‌وجوی عنوان" aria-label="جست‌وجوی عنوان" />
        <select name="publication" defaultValue={publication ?? ""} aria-label="وضعیت انتشار">
          <option value="">همهٔ وضعیت‌ها</option><option value="published">منتشرشده</option><option value="draft">پیش‌نویس</option>
        </select>
        <button className="admin-primary">اعمال فیلتر</button>
      </form>
      {posts.length ? <ul>{posts.map((post) => <li key={post.slug} data-selected={post.slug === selected?.slug || undefined}>
        <span className="journal-library__icon" aria-hidden="true"><Icon name="doc" /></span>
        <div className="journal-library__title"><strong>{post.title}</strong><span data-published={post.published}>{post.published ? "منتشرشده" : "پیش‌نویس"}</span><small>{date.format(post.created_at)}</small></div>
        <EditorialRowActions title={post.title} edit={listPath + "&journalPage=" + current + "&edit=" + encodeURIComponent(post.slug)} deleteAction={deleteArticle.bind(null, post.slug)}>
          {post.published && can(staff.role, "seo") && <a href={"/admin?view=seo&scope=journal&edit=" + encodeURIComponent("/journal/" + encodeURIComponent(post.slug) + "/")}>سئوی مقاله</a>}
          {post.published && <a href={"/journal/" + encodeURIComponent(post.slug) + "/"} target="_blank" rel="noopener noreferrer">مشاهدهٔ عمومی ↗</a>}
        </EditorialRowActions>
      </li>)}</ul> : <p>مطلبی با این فیلتر پیدا نشد.</p>}
      {last > 1 && <nav className="seo-links" aria-label="صفحه‌بندی مطالب">
        {current > 1 && <a href={listPath + "&journalPage=" + (current - 1)}>قبلی</a>}
        <span>{format.format(current)} از {format.format(last)}</span>
        {current < last && <a href={listPath + "&journalPage=" + (current + 1)}>بعدی</a>}
      </nav>}
    </section>
  </section>;
}
