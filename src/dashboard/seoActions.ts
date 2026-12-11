"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { database } from "@/site/catalogue.server";
import { parseSeoOptions, seoPages } from "@/site/seo";
import { readSeoCollections } from "@/site/seoCollections.server";
import { readJournalSeoEntries } from "@/site/journal.server";

export async function updatePublicSeo(path: string, form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "seo")) redirect("/admin");
  const isArticle = path.startsWith("/journal/") && path !== "/journal/";
  const isCollection = path.startsWith("/collections/");
  const target = isCollection ? await readSeoCollections() : isArticle ? await readJournalSeoEntries() : seoPages;
  const back = "/admin?view=seo&scope=" + (isCollection ? "taxonomy" : isArticle ? "journal" : "pages");
  if (!target.some((page) => page.path === path)) redirect(back);
  const dest = back + "&edit=" + encodeURIComponent(path);
  const title = String(form.get("seoTitle") ?? "").trim();
  const description = String(form.get("seoDescription") ?? "").trim();
  const intro = isCollection ? String(form.get("collectionIntro") ?? "").trim() : undefined;
  if ((intro?.length ?? 0) > 2000) redirect(dest + "&error=input");
  const aboutLead = path === "/about/" && form.has("aboutLead") ? String(form.get("aboutLead")).trim() : undefined;
  const aboutDetails = path === "/about/" && form.has("aboutDetails") ? String(form.get("aboutDetails")).trim() : undefined;
  if ((aboutLead?.length ?? 0) > 500 || (aboutDetails?.length ?? 0) > 2000) redirect(dest + "&error=input");
  const advancedRequested = form.get("confirmAdvanced") === "on";
  if (advancedRequested && seoPages.some((page) => page.path === path) && staff.role !== "SUPER_ADMIN") redirect(dest + "&error=input");
  const options = parseSeoOptions(form, advancedRequested);
  if (!options) redirect(dest + "&error=input");
  if (title.length > 70 || description.length > 170) redirect(dest + "&error=input");
  await database().query(`WITH changed AS (
    INSERT INTO abnoos_store_control(settings) VALUES (jsonb_build_object('publicSeo',jsonb_build_object($1::text,$2::jsonb)))
    ON CONFLICT (singleton) DO UPDATE SET settings=jsonb_set(abnoos_store_control.settings,'{publicSeo}',
      coalesce(abnoos_store_control.settings->'publicSeo','{}'::jsonb) || jsonb_build_object($1::text,coalesce(abnoos_store_control.settings->'publicSeo'->($1::text),'{}'::jsonb) || $2::jsonb))
    RETURNING singleton
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $3,'seo.update',$1 FROM changed`,
  [path, { title, description, ...options, intro, aboutLead, aboutDetails }, staff.username]);
  revalidatePath(path);
  redirect(dest + "&saved=1");
}
