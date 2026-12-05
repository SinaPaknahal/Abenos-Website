import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can, roleLabels, type Role } from "./permissions";
import { manageStaff } from "./actions";
import { redirect } from "next/navigation";

const dates = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran",
});

export async function StaffDirectory() {
  const viewer = await currentStaff();
  if (!viewer || !can(viewer.role, "staff")) redirect("/admin");
  const { rows } = await database().query<{ username: string; role: Role; active: boolean; last_login: Date | null }>(
    "SELECT username, role, active, last_login FROM abnoos_staff ORDER BY username"
  );
  return <ul className="admin-panel admin-seo-list">{rows.map((entry) => (
    <li key={entry.username}>
      <div><strong><bdi>{entry.username}</bdi></strong><p>{roleLabels[entry.role]} · {entry.active ? "فعال" : "غیرفعال"}</p>
        <p>{entry.last_login ? dates.format(entry.last_login) : "ورودی ثبت نشده"}</p>
      </div>
      <form className="admin-staff-actions" action={manageStaff}>
        <input type="hidden" name="username" value={entry.username} />
        {entry.role !== "SUPER_ADMIN" && <button name="action" value={entry.active ? "deactivate" : "activate"}>{entry.active ? "غیرفعال‌کردن" : "فعال‌کردن"}</button>}
        <button name="action" value="revoke">پایان نشست‌ها</button>
      </form>
    </li>
  ))}</ul>;
}

const actionLabels: Record<string, string> = {
  login: "ورود", "product.create": "ایجاد محصول", "product.update": "ویرایش محصول",
  "seo.update": "ویرایش سئو", "inventory.update": "تغییر موجودی", "staff.activate": "فعال‌کردن حساب",
  "staff.deactivate": "غیرفعال‌کردن حساب", "staff.revoke": "پایان نشست‌ها",
};
export async function AuditLog() {
  const viewer = await currentStaff();
  if (!viewer || !can(viewer.role, "audit")) redirect("/admin");
  const { rows } = await database().query<{ id: string; actor: string; action: string; resource: string; happened_at: Date }>(
    "SELECT id,actor,action,resource,happened_at FROM abnoos_audit ORDER BY id DESC LIMIT 50"
  );
  return <ul className="admin-panel admin-seo-list">{rows.map((entry) => (
    <li key={entry.id}><div><strong>{actionLabels[entry.action] ?? entry.action}</strong>
      <p><bdi>{entry.actor}</bdi> · <bdi>{entry.resource}</bdi></p></div><time>{dates.format(entry.happened_at)}</time></li>
  ))}</ul>;
}
