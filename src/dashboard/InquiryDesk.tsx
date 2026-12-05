import { database } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { reviewInquiry } from "./inquiryActions";

const dates = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short",
});
const kinds: Record<string, string> = { quote: "استعلام قیمت", tech: "پرسش فنی", consult: "مشاوره" };

export async function InquiryDesk() {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return null;
  const { rows } = await database().query<{ reference: string; reviewed: boolean; created_at: Date; payload: Record<string, string> }>(
    "SELECT reference,reviewed,created_at,payload FROM abnoos_inquiries ORDER BY reviewed,created_at DESC LIMIT 50"
  );
  if (!rows.length) return <p className="admin-panel admin-empty">هنوز درخواستی ثبت نشده است.</p>;
  return <section className="admin-panel"><ul className="admin-task-list">{rows.map((entry) => (
    <li key={entry.reference}>
      <details>
        <summary>{kinds[entry.payload.kind]} · {entry.payload.name} · {entry.reviewed ? "بررسی شده" : "جدید"} <bdi>{entry.reference}</bdi></summary>
        <p>{entry.payload.message}</p>
        <dl><dt>زمان ثبت</dt><dd>{dates.format(entry.created_at)}</dd>
          <dt>تلفن</dt><dd><bdi>{entry.payload.phone}</bdi></dd>
          {entry.payload.email && <><dt>ایمیل</dt><dd><bdi>{entry.payload.email}</bdi></dd></>}
          {entry.payload.company && <><dt>شرکت</dt><dd>{entry.payload.company}</dd></>}
          {entry.payload.product && <><dt>کالا</dt><dd><bdi>{entry.payload.product}</bdi></dd></>}
          {entry.payload.capacity && <><dt>ظرفیت</dt><dd>{entry.payload.capacity}</dd></>}
        </dl>
        {!entry.reviewed && <form action={reviewInquiry.bind(null, entry.reference)}><button className="admin-primary">علامت‌گذاری به‌عنوان بررسی‌شده</button></form>}
      </details>
    </li>
  ))}</ul></section>;
}
