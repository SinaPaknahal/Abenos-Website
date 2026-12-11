import { redirect } from "next/navigation";
import { Icon } from "@/components/ui";
import { SupportPushButton } from "@/components/SupportChat";
import { changeOwnStaffPassword } from "./auth";

const feedback: Record<string, string> = {
  invalid: "رمز جدید باید ۱۲ تا ۲۵۶ کاراکتر و با رمز فعلی متفاوت باشد.",
  confirm: "رمز جدید و تکرار آن یکسان نیستند.",
  current: "رمز فعلی درست نیست.",
  limit: "تعداد تلاش‌ها بیش از حد مجاز است. کمی بعد دوباره امتحان کنید.",
  session: "نشست حساب تغییر کرده است. دوباره وارد پنل شوید و تلاش کنید.",
  error: "تغییر رمز انجام نشد. دوباره تلاش کنید.",
};

async function savePassword(form: FormData) {
  "use server";
  const current = form.get("current");
  const next = form.get("next");
  const confirm = form.get("confirm");
  if (typeof current !== "string" || typeof next !== "string" || next !== confirm) {
    redirect("/admin/?view=account&password=confirm");
  }
  const result = await changeOwnStaffPassword(current, next).catch(() => "error");
  redirect("/admin/?view=account&password=" + result);
}

export function StaffAccount({ username, roleLabel, productAccess, status }: {
  username: string;
  roleLabel: string;
  productAccess: boolean;
  status?: string;
}) {
  return <div className="staff-account">
    <section className="admin-panel staff-account-summary" aria-labelledby="staff-profile">
      <header className="staff-account-heading">
        <span className="staff-account-avatar" aria-hidden="true">{Array.from(username)[0]?.toLocaleUpperCase()}</span>
        <div><h2 id="staff-profile">حساب کاربری من</h2><bdi>{username}</bdi></div>
      </header>
      <dl><div><dt>نقش در پنل</dt><dd>{roleLabel}</dd></div></dl>
      {productAccess && <section className="staff-account-notifications" aria-labelledby="staff-notifications">
        <div><h3 id="staff-notifications">اعلان گفت‌وگوها</h3><p>دریافت اعلان پیام جدید روی همین دستگاه</p></div>
        <SupportPushButton />
      </section>}
    </section>
    <form className="admin-editor staff-account-security" action={savePassword} aria-labelledby="staff-password">
      <header className="staff-account-heading">
        <span className="store-control-icon"><Icon name="shield" aria-hidden="true" /></span>
        <h2 id="staff-password">تغییر رمز عبور</h2>
      </header>
      {status === "success" && <p className="admin-notice" role="status">رمز عبور تغییر کرد و نشست‌های دیگر بسته شدند.</p>}
      {status && Object.hasOwn(feedback, status) && <p className="admin-notice" role="alert">{feedback[status]}</p>}
      <label>رمز فعلی<input name="current" type="password" dir="ltr" autoComplete="current-password" maxLength={256} required /></label>
      <div className="admin-fields">
        <label>رمز جدید<input name="next" type="password" dir="ltr" autoComplete="new-password" minLength={12} maxLength={256} aria-describedby="staff-password-help" required /></label>
        <label>تکرار رمز جدید<input name="confirm" type="password" dir="ltr" autoComplete="new-password" minLength={12} maxLength={256} required /></label>
      </div>
      <footer className="staff-account-footer">
        <small id="staff-password-help">حداقل ۱۲ کاراکتر. پس از تغییر رمز، ورود در دستگاه‌های دیگر پایان می‌یابد.</small>
        <button className="admin-primary">ذخیرهٔ رمز جدید</button>
      </footer>
    </form>
  </div>;
}
