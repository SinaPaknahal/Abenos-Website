"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { fulfillmentStates, paymentStates, type OrderOperations } from "./orderOperations";
import { can } from "./permissions";

export async function reviewInquiry(reference: string, from?: string) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) redirect("/admin");
  const view = from === "orders" || from === "proformas" ? from : "inquiries";
  if (!/^ABN-[A-F0-9]{12}$/.test(reference)) redirect("/admin?view=" + view + "&error=input");
  await database().query(`WITH changed AS (
    UPDATE abnoos_inquiries SET reviewed=true WHERE reference=$1 AND NOT reviewed AND (NOT $3::boolean OR payload->>'kind'='proforma') RETURNING reference
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $2,'inquiry.review',reference FROM changed`, [reference, staff.username, view !== "inquiries"]);
  revalidatePath("/admin");
  redirect("/admin?view=" + view + "&saved=1");
}

export async function saveOrderOperations(reference: string, mode: "orders" | "payments" | "proformas", form: FormData) {
  const staff = await currentStaff();
  if (!staff || (mode !== "orders" && mode !== "payments" && mode !== "proformas") || !can(staff.role, mode === "payments" ? "orderPayments" : "products")) redirect("/admin");
  const url = "/admin/?view=" + mode;
  const state = mode === "proformas" ? "confirmed" : String(form.get("state") ?? "");
  if (!/^ABN-[A-F0-9]{12}$/.test(reference)) redirect(url + "&error=input");
  let patch: OrderOperations;
  if (mode === "payments") {
    const raw = String(form.get("amount") ?? "").trim();
    const amount = Number(raw);
    if (!Object.hasOwn(paymentStates, state) || !/^\d{0,14}$/.test(raw) || !Number.isSafeInteger(amount) ||
        ((state === "paid" || state === "partial" || state === "refunded") && amount <= 0) ||
        (state === "unpaid" && amount !== 0)) redirect(url + "&error=input");
    patch = { payment: state as keyof typeof paymentStates, amount, receipt: String(form.get("receipt") ?? "").trim().slice(0, 100) };
  } else {
    if (state === "pending" || !Object.hasOwn(fulfillmentStates, state)) redirect(url + "&error=input");
    patch = { shipping: state as keyof typeof fulfillmentStates, tracking: String(form.get("tracking") ?? "").trim().slice(0, 100), shippingNote: String(form.get("note") ?? "").trim().slice(0, 500) };
  }
  await database().query(`WITH changed AS (
    UPDATE abnoos_inquiries
    SET payload=jsonb_set(payload,'{operations}',COALESCE(payload->'operations','{}'::jsonb) || $2::jsonb)
    WHERE reference=$1 AND payload->>'kind'='proforma' AND jsonb_typeof(payload->'order')='object'
      AND ($5 = 'payments' OR (COALESCE(payload#>>'{operations,shipping}','pending') = 'pending') = ($5 = 'proformas'))
    RETURNING reference
  ) INSERT INTO abnoos_audit(actor,action,resource)
    SELECT $3,$4,reference FROM changed`, [reference, JSON.stringify(patch), staff.username, "order." + mode + "." + state, mode]);
  revalidatePath("/admin");
  redirect((mode === "proformas" ? "/admin/?view=orders" : url) + "&saved=1");
}
