"use server";

import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { redirect } from "next/navigation";
import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";

const derive = promisify(scrypt);
const staffPage = "/admin?view=staff";

export async function createStaffAccount(form: FormData) {
  const viewer = await currentStaff();
  if (!viewer || !can(viewer.role, "staff")) redirect("/admin");
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const role = form.get("role");
  if (!/^[a-z][a-z0-9.]{2,63}$/.test(username) || password.length < 12 || password.length > 256 || !password.trim() ||
      (role !== "PRODUCT_SUPPORT" && role !== "SEO_SPECIALIST")) redirect(staffPage + "&error=input");

  const salt = randomBytes(32).toString("hex");
  const hash = (await derive(password, salt, 64) as Buffer).toString("hex");
  const result = await database().query(`WITH created AS (
    INSERT INTO abnoos_staff(username,password_hash,role) VALUES ($1,$2,$3)
    ON CONFLICT (username) DO NOTHING RETURNING username
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $4,'staff.create',username FROM created`,
  [username, salt + ":" + hash, role, viewer.username]);
  redirect(staffPage + (result.rowCount ? "&saved=1" : "&error=duplicate"));
}

export async function deleteStaffAccount(form: FormData) {
  const viewer = await currentStaff();
  if (!viewer || !can(viewer.role, "staff")) redirect("/admin");
  const username = String(form.get("username") ?? "");
  if (username === viewer.username || !/^[a-z][a-z0-9.]{2,63}$/.test(username) || form.get("confirm") !== "yes")
    redirect(staffPage + "&error=input");

  const client = await database().connect();
  try {
    await client.query("BEGIN");
    const target = await client.query("SELECT username FROM abnoos_staff WHERE username=$1 AND role<>'SUPER_ADMIN' FOR UPDATE", [username]);
    if (target.rowCount) {
      await client.query("DELETE FROM abnoos_staff_sessions WHERE username=$1", [username]);
      await client.query("DELETE FROM abnoos_login_attempts WHERE username=$1", [username]);
      await client.query("DELETE FROM abnoos_staff WHERE username=$1", [username]);
      await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,'staff.delete',$2)", [viewer.username, username]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  redirect(staffPage + "&saved=1");
}
