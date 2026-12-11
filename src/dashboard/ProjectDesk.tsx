import { uploadEditorialImages } from "@/site/editorialImages.server";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { database } from "@/site/catalogue.server";
import { initialProjects, readPublishedProjects } from "@/site/publishedProjects.server";
import { EditorialRowActions } from "./EditorialRowActions";

const desk = "/admin?view=seo&scope=projects";
async function saveProject(id: string | null, form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "seo")) redirect("/admin/");
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  if (!title || !description || title.length > 150 || description.length > 4000) redirect(desk + "&error=input");
  const category = String(form.get("category") ?? "").trim();
  const details = String(form.get("details") ?? "").trim();
  if (category.length > 120 || details.length > 4000) redirect(desk + "&error=input");
  const uploaded = await uploadEditorialImages(form);
  const existing = id ? (await readPublishedProjects()).find((project) => project.id === id) : undefined;
  if (id && !existing) redirect(desk);
  const images = uploaded && [...(existing?.images ?? []).filter((_, index) => !form.has("removeImage-" + index)), ...uploaded];
  if (!images || images.length > 6) redirect(desk + "&error=input" + (id ? "&edit=" + encodeURIComponent(id) : ""));
  const capacity = String(form.get("capacity") ?? "").trim().slice(0, 120);
  const capacityDetails = String(form.get("capacityDetails") ?? "").trim().slice(0, 220);
  const project = { ...existing, id: id ?? randomUUID(), title, description, category, details, images, capacity, capacityDetails };
  if (id) return changeProject(id, project, staff.username);
  await database().query(`WITH changed AS (
    INSERT INTO abnoos_store_control(settings) VALUES (jsonb_build_object('publishedProjects', $1::jsonb))
    ON CONFLICT (singleton) DO UPDATE SET settings=jsonb_set(abnoos_store_control.settings,'{publishedProjects}',
      $1::jsonb || coalesce(abnoos_store_control.settings->'publishedProjects','[]'::jsonb))
    RETURNING singleton
  ) INSERT INTO abnoos_audit(actor, action, resource) SELECT $2, 'seo.project.publish', $3 FROM changed`, [JSON.stringify([project]), staff.username, project.id]);
  revalidatePath("/projects/");
  redirect(desk + "&saved=1");
}

async function changeProject(id: string, project: Awaited<ReturnType<typeof readPublishedProjects>>[number] | null, actor: string) {
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("INSERT INTO abnoos_store_control(settings) VALUES ('{}') ON CONFLICT (singleton) DO NOTHING");
    await client.query(`WITH changed AS (
      UPDATE abnoos_store_control SET settings = jsonb_set(settings, '{publishedProjects}', (
        SELECT coalesce(jsonb_agg(CASE WHEN item->>'id' = $1 THEN $2::jsonb ELSE item END ORDER BY position), '[]'::jsonb)
        FROM jsonb_array_elements(coalesce(settings->'publishedProjects','[]'::jsonb) ||
          CASE WHEN settings->'managedLegacyProjects' = 'true'::jsonb THEN '[]'::jsonb ELSE $5::jsonb END
        ) WITH ORDINALITY AS entries(item, position)
        WHERE item->>'id' <> $1 OR $2::jsonb IS NOT NULL
      )) || '{"managedLegacyProjects":true}'::jsonb WHERE singleton RETURNING singleton
    ) INSERT INTO abnoos_audit(actor, action, resource) SELECT $3, $4, $1 FROM changed`,
      [id, project, actor, project ? "seo.project.edit" : "seo.project.delete", JSON.stringify(initialProjects)]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  revalidatePath("/projects/");
  redirect(desk + "&saved=1");
}

async function deleteProject(id: string, form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "seo") || form.get("confirm") !== "yes") redirect(desk);
  return changeProject(id, null, staff.username);
}

export async function ProjectDesk({ edit }: { edit?: string }) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "seo")) redirect("/admin/");
  const projects = await readPublishedProjects();
  const selected = projects.find((project) => project.id === edit);
  return <section className="admin-panel seo-list project-desk">
    <h2>{selected ? "ویرایش پروژه" : "افزودن پروژه"}</h2>
    <form key={selected?.id ?? "new"} className="admin-editor" action={saveProject.bind(null, selected?.id ?? null)}>
      <label>نام پروژه<input name="title" defaultValue={selected?.title} required maxLength={150} /></label>
      <label>نوع پروژه<input name="category" defaultValue={selected?.category} maxLength={120} placeholder="مثلاً اسمز معکوس صنعتی" /></label>
      <label>شرح پروژه<textarea name="description" defaultValue={selected?.description} rows={5} required maxLength={4000} /></label>
      <label>توضیحات تکمیلی<textarea name="details" defaultValue={selected?.details} rows={3} maxLength={4000} /></label>
      {selected?.layout === "featured" && <>
        <label>ظرفیت سامانه<input name="capacity" defaultValue={selected.capacity} maxLength={120} /></label>
        <label>توضیح ظرفیت<input name="capacityDetails" defaultValue={selected.capacityDetails} maxLength={220} /></label>
      </>}
      {!!selected?.images?.length && <div className="editorial-media">{selected.images.map((src, index) => <label key={index}><img src={src} alt="" /><span><input type="checkbox" name={"removeImage-" + index} /> برداشتن تصویر {index + 1}</span></label>)}</div>}
      <label>عکس‌های پروژه<input name="gallery" type="file" multiple accept="image/jpeg,image/png,image/webp" /><small>حداکثر ۶ تصویر، هرکدام تا ۷۵۰ کیلوبایت. تصویر اول بزرگ‌تر نمایش داده می‌شود.</small></label>
      <div className="seo-links"><button className="admin-primary">{selected ? "ذخیرهٔ تغییرات" : "انتشار در صفحهٔ پروژه‌ها"}</button>{selected && <a href={desk}>پروژهٔ جدید</a>}</div>
    </form>
    {projects.length > 0 && <div className="journal-library"><header><h2>پروژه‌های ثبت‌شده</h2></header><ul>{projects.map(({ id, title, category, images }) => <li key={id}>
      <span className="journal-library__icon" aria-hidden="true">▧</span><div className="journal-library__title"><strong>{title}</strong><small>{category || "پروژه"} · {new Intl.NumberFormat("fa-IR").format(images?.length ?? 0)} تصویر</small></div>
      <EditorialRowActions edit={desk + "&edit=" + encodeURIComponent(id)} title={title} deleteAction={deleteProject.bind(null, id)}><a href={"/projects/#project-" + id}>مشاهدهٔ عمومی ↗</a>
      </EditorialRowActions>
    </li>)}</ul></div>}
  </section>;
}
