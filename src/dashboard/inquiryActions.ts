"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";

export async function reviewInquiry(reference: string) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) redirect("/admin");
  if (!/^ABN-[A-F0-9]{12}$/.test(reference)) redirect("/admin?view=inquiries&error=input");
  await database().query(`WITH changed AS (
    UPDATE abnoos_inquiries SET reviewed=true WHERE reference=$1 AND NOT reviewed RETURNING reference
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $2,'inquiry.review',reference FROM changed`, [reference, staff.username]);
  revalidatePath("/admin");
  redirect("/admin?view=inquiries&saved=1");
}
