"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";

export async function saveSeoRecord(kind: "keywords" | "tasks", form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "seo") || !["keywords", "tasks"].includes(kind)) redirect("/admin");
  const back = "/admin?view=seo&scope=" + kind;
  const get = (key: string) => String(form.get(key) ?? "").trim();
  const id = get("id") || randomUUID();
  const title = get("title");
  const target = get("target");
  const notes = get("notes");
  const date = get("date");
  const cluster = kind === "keywords" ? get("cluster") : "";
  const intent = kind === "keywords" ? get("intent") : "";
  const status = get("status");
  const priority = get("priority");
  if (!/^[a-f0-9-]{36}$/.test(id) || !title || title.length > 150 || notes.length > 2000 ||
      target.length > 300 || (target && !/^\/(?!\/)[a-z0-9_/%-]*$/i.test(target)) ||
      (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) || cluster.length > 120 ||
      !["open", "working", "done"].includes(status) || !["normal", "high", "low"].includes(priority) ||
      !["", "informational", "commercial", "transactional", "navigational"].includes(intent)) redirect(back + "&error=input");
  const key = kind === "keywords" ? "seoKeywords" : "seoTasks";
  const record = { title, target, notes, date, cluster, intent, status, priority, updated: new Date().toISOString() };
  const changed = await database().query(
    `WITH saved AS (
      INSERT INTO abnoos_store_control(settings) VALUES (jsonb_build_object($1::text,jsonb_build_object($2::text,$3::jsonb)))
      ON CONFLICT (singleton) DO UPDATE SET settings=jsonb_set(abnoos_store_control.settings,ARRAY[$1::text],
        coalesce(abnoos_store_control.settings->($1::text),'{}'::jsonb) || jsonb_build_object($2::text,$3::jsonb))
      WHERE abnoos_store_control.settings->($1::text) ? ($2::text) OR
        (SELECT count(*) FROM jsonb_object_keys(coalesce(abnoos_store_control.settings->($1::text),'{}'::jsonb))) < 1000
      RETURNING singleton
    ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $4,$5,$2 FROM saved`,
    [key, id, record, staff.username, "seo." + kind],
  );
  redirect(back + (changed.rowCount ? "&saved=1" : "&error=input"));
}
