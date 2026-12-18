"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { database } from "@/site/catalogue.server";
import { readStoreSettings } from "@/site/storeControl.server";
import { localTehranTime, type StoreSettings } from "@/site/storeControl";
import { currentStaff } from "./auth";
import { can } from "./permissions";

export async function saveStoreSettings(form: FormData) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) redirect("/admin");
  const opens = String(form.get("opens") ?? "");
  const closes = String(form.get("closes") ?? "");
  const days = form.getAll("days").map(String).filter((day) => day !== "Fri");
  const holidays = String(form.get("holidays") ?? "").trim().split(/\s+/).filter(Boolean);
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!time.test(opens) || !time.test(closes) || opens >= closes ||
    days.some((day) => !["Sat","Sun","Mon","Tue","Wed","Thu"].includes(day)) ||
    holidays.length > 100 || holidays.some((day) => !/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day)) {
    redirect("/admin?view=control&error=input");
  }
  const previous = await readStoreSettings();
  const settings: StoreSettings = {
    scheduled: form.has("scheduled"), suspended: form.get("salesMode") === "closed", forceOpen: form.get("salesMode") === "open", requireConfirmation: form.has("requireConfirmation"),
    opens, closes, days: [...new Set(days)], holidays: [...new Set(holidays)],
    confirmedDate: form.get("operation") === "confirm" ? localTehranTime().date : previous.confirmedDate,
  };
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    await client.query("INSERT INTO abnoos_store_control (settings) VALUES ($1) ON CONFLICT (singleton) DO UPDATE SET settings=abnoos_store_control.settings || EXCLUDED.settings", [settings]);
    await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,'store.update','settings')", [staff.username]);
    await client.query("COMMIT");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
  revalidatePath("/", "layout");
  redirect("/admin?view=control&saved=1");
}
