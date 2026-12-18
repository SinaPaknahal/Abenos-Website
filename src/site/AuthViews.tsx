"use client";

import { useNotification } from "@/components/Notifications";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Store: sign-in and registration (frontend only). The account is a local mock:
 * no password is stored or sent. Swap `useAccount().signIn/register` for API calls later.
 * `?next=/checkout` returns the visitor to where they came from.
 */
import { useEffect, useId, useState, type FormEvent, type HTMLAttributes } from "react";
import { Icon, Logo } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { toLatinDigits } from "@/lib/format";
import { useAccount } from "@/store/account";

export const isPhone = (s: string) => /^(\+98|0098|0)?9\d{9}$/.test(toLatinDigits(s));
const isEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());

/** Read a safe in-site `next` target from the current path. */
export function useNext(fallback = "/account") {
  const { path } = useNav();
  const next = new URLSearchParams(path.split("?")[1] ?? "").get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  dir?: "ltr" | "rtl";
  wide?: boolean;
  multiline?: boolean;
  placeholder?: string;
  optional?: boolean;
  options?: readonly string[];
  disabled?: boolean;
};

export function Field({ label, value, onChange, error, hint, type = "text", autoComplete, inputMode, dir, wide, multiline, placeholder, optional, options, disabled }: FieldProps) {
  const { t } = useSiteLanguage();
  const id = useId();
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  const common = {
    id,
    value,
    placeholder,
    autoComplete,
    dir,
    "aria-invalid": error ? ("true" as const) : undefined,
    "aria-describedby": error || hint ? `${id}-m` : undefined,
  };
  return (
    <div className={`st-field${wide ? " st-field--wide" : ""}`}>
      <label htmlFor={id}>
        {t(label)}
        {optional && <span className="st-muted">{" " + t("(اختیاری)")}</span>}
      </label>
      <div className="st-field__ctl">
        {options ? (
          <select {...common} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
            <option value="" disabled>{placeholder}</option>
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        ) : multiline ? (
          <textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input {...common} type={isPw && show ? "text" : type} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
        )}
        {isPw && (
          <button type="button" className="st-field__eye" onClick={() => setShow((s) => !s)} aria-label={show ? t("پنهان کردن رمز") : t("نمایش رمز")} aria-pressed={show}>
            <Icon name={show ? "eyeOff" : "eye"} size={18} />
          </button>
        )}
      </div>
      {(error || hint) && (
        <span id={`${id}-m`} className={error ? "st-field__err" : "st-field__hint"} role={error ? "alert" : undefined}>
          {t(error ?? hint)}
        </span>
      )}
    </div>
  );
}

function AuthShell({ title, lead, children, aside }: { title: string; lead: string; children: React.ReactNode; aside: React.ReactNode }) {
  const { t } = useSiteLanguage();
  return (
    <div className="store st-page st-auth">
      <div className="st-wrap">
        <div className="st-auth__grid">
          <section className="st-auth__card">
            <div className="st-auth__head">
              <h1 className="st-title st-title--sm">{t(title)}</h1>
              <p className="st-muted">{t(lead)}</p>
            </div>
            {children}
            <p className="st-sample st-sample--inline">
              <Icon name="lock" size={14} />{" " + t("پیش‌نمایش طراحی: اطلاعات فقط در همین مرورگر ذخیره می‌شود و رمز عبور نگهداری نمی‌شود.")}</p>
          </section>
          <aside className="st-auth__aside" aria-hidden="true">
            <Logo />
            {aside}
          </aside>
        </div>
      </div>
    </div>
  );
}

const PERKS = (
  <ul className="st-auth__perks">
    <li>
      <Icon name="box" /> پیگیری سفارش‌ها و وضعیت ارسال
    </li>
    <li>
      <Icon name="doc" /> دریافت پیش‌فاکتور و فاکتور رسمی
    </li>
    <li>
      <Icon name="phone" /> مشاوره فنی اختصاصی برای پروژه‌ها
    </li>
  </ul>
);

export function LoginView({ staffDestination }: { staffDestination?: string } = {}) {
  const notify = useNotification();
  const { t } = useSiteLanguage();
  const account = useAccount();
  const { push } = useNav();
  const next = useNext();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [errors, setErrors] = useState<{ email?: string; pw?: string }>({});

  const [pending, setPending] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    if (/^[a-z][a-z0-9.]{2,63}$/i.test(email.trim())) {
      setPending(true);
      notify({ key: "login", tone: "loading", message: t("در حال ورود…") });
      try {
        const response = await fetch("/api/staff-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email.trim(), password: pw }),
        });
        if (response.ok) { notify({ key: "login", tone: "success", message: t("ورود موفق بود.") }); push(staffDestination ?? "/admin"); return; }
        notify({ key: "login", tone: "error", message: t("ورود ناموفق بود.") });
        setErrors({ pw: "ورود ناموفق بود. نام کاربری و رمز عبور را بررسی کنید." });
      } catch {
        notify({ key: "login", tone: "error", message: t("سرویس ورود در دسترس نیست.") });
        setErrors({ pw: "سرویس ورود در دسترس نیست." });
      } finally { setPending(false); }
      return;
    }
    const err: typeof errors = {};
    if (!isEmail(email) && !isPhone(email)) err.email = "ایمیل یا شماره موبایل معتبر وارد کنید.";
    if (pw.length < 6) err.pw = "رمز عبور دست‌کم ۶ کاراکتر است.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const id = email.trim();
    if (isPhone(id)) account.signIn(`${toLatinDigits(id)}@phone.local`, undefined);
    else account.signIn(id.toLowerCase());
    notify({ tone: "success", message: t("ورود موفق بود.") });
    push(next);
  };

  return (
    <AuthShell
      title={t("ورود به حساب کاربری")}
      lead={t("برای ثبت سفارش، پیگیری و دریافت پیش‌فاکتور وارد شوید.")}
      aside={
        <>
          <h2 className="st-h2">{t("خرید تجهیزات تصفیه آب، ساده و شفاف")}</h2>
          {t(PERKS)}
        </>
      }
    >
      <form className="st-form" onSubmit={submit} noValidate>
        <Field label={t("شماره موبایل یا ایمیل")} value={email} onChange={setEmail} error={t(errors.email)} autoComplete="username" dir="ltr" />
        <Field label={t("رمز عبور")} type="password" value={pw} onChange={setPw} error={t(errors.pw)} autoComplete="current-password" dir="ltr" />
        <div className="st-form__row">
          <label className="st-check">
            <input type="checkbox" defaultChecked />
            <span>{t("مرا به خاطر بسپار")}</span>
          </label>
          <button type="button" className="st-link st-link--muted st-small" onClick={() => setErrors({ email: "بازیابی رمز در نسخه نهایی فعال می‌شود." })}>{t("فراموشی رمز عبور")}</button>
        </div>
        <button type="submit" disabled={pending} className="st-btn st-btn--primary st-btn--block st-btn--lg">{t("ورود")}</button>
      </form>
      <p className="st-auth__switch">{t("حساب ندارید؟") + " "}<NavLink to={`/register${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}>{t("ثبت‌نام کنید")}</NavLink>
      </p>
    </AuthShell>
  );
}

export function RegisterView() {
  const notify = useNotification();
  const { t } = useSiteLanguage();
  const account = useAccount();
  const { push } = useNav();
  const next = useNext();
  const [f, setF] = useState({ name: "", contact: "", company: "", pw: "" });
  const [type, setType] = useState<"person" | "company">("person");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof f | "agree", string>>>({});
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    if (account.ready && account.user) push(next);
  }, [account.ready, account.user, next, push]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (f.name.trim().length < 3) err.name = "نام و نام خانوادگی را وارد کنید.";
    const contact = f.contact.trim();
    const mobile = isPhone(contact);
    if (!mobile && !isEmail(contact)) err.contact = "شماره موبایل یا ایمیل معتبر وارد کنید.";
    if (type === "company" && f.company.trim().length < 2) err.company = "نام شرکت یا سازمان را وارد کنید.";
    if (f.pw.length < 6) err.pw = "رمز عبور دست‌کم ۶ کاراکتر است.";
    if (!agree) err.agree = "برای ادامه، شرایط استفاده را بپذیرید.";
    setErrors(err);
    if (Object.keys(err).length) return;
    account.register({ name: f.name.trim(), phone: mobile ? "0" + toLatinDigits(contact).slice(-10) : "", email: mobile ? "" : contact.toLowerCase(), company: type === "company" ? f.company.trim() : undefined });
    notify({ tone: "success", message: t("حساب آزمایشی ساخته شد.") });
  };

  return (
    <AuthShell
      title={t("ساخت حساب کاربری")}
      lead={t("در کمتر از یک دقیقه حساب بسازید و سفارش‌هایتان را یکجا پیگیری کنید.")}
      aside={
        <>
          <h2 className="st-h2">{t("حساب شخصی یا سازمانی")}</h2>
          <p className="st-muted">{t("برای شرکت‌ها، پیش‌فاکتور و فاکتور رسمی به نام سازمان صادر می‌شود.")}</p>
          {t(PERKS)}
        </>
      }
    >
      <form className="st-form" onSubmit={submit} noValidate>
        <div className="st-seg" role="radiogroup" aria-label={t("نوع حساب")}>
          <button type="button" role="radio" aria-checked={type === "person"} onClick={() => setType("person")}>{t("شخصی")}</button>
          <button type="button" role="radio" aria-checked={type === "company"} onClick={() => setType("company")}>{t("شرکت / سازمان")}</button>
        </div>
        <Field label={t("نام و نام خانوادگی")} value={f.name} onChange={set("name")} error={t(errors.name)} autoComplete="name" />
        {type === "company" && <Field label={t("نام شرکت یا سازمان")} value={f.company} onChange={set("company")} error={t(errors.company)} autoComplete="organization" />}
        <Field label={t("موبایل یا ایمیل")} value={f.contact} onChange={set("contact")} error={t(errors.contact)} autoComplete="username" dir="ltr" />
        <Field label={t("رمز عبور")} type="password" value={f.pw} onChange={set("pw")} error={t(errors.pw)} hint={t("دست‌کم ۶ کاراکتر")} autoComplete="new-password" dir="ltr" />
        <div>
          <label className="st-check">
            <input type="checkbox" checked={agree} onChange={(e) => (setAgree(e.target.checked), setErrors((x) => ({ ...x, agree: undefined })))} aria-invalid={errors.agree ? "true" : undefined} />
            <span>{t("شرایط استفاده و حریم خصوصی را می‌پذیرم.")}</span>
          </label>
          <details className="st-registration-terms">
            <summary>{t("مشاهدهٔ شرایط استفاده و حریم خصوصی")}</summary>
            <p>{t("از حساب کاربری برای پیگیری سفارش‌ها و درخواست‌های خود استفاده کنید. اطلاعات تماس را درست وارد کنید و رمز عبور را در اختیار دیگران قرار ندهید.")}</p>
            <p>{t("اطلاعاتی که در فرم‌های حساب، سفارش یا پشتیبانی وارد می‌کنید برای رسیدگی به همان درخواست و ارتباط با شما استفاده می‌شود. برای پرسش دربارهٔ اطلاعاتتان از بخش تماس با ما استفاده کنید.")} <a href="/contact">{t("تماس با ما")}</a></p>
          </details>
          {errors.agree && (
            <span className="st-field__err" role="alert">
              {t(errors.agree)}
            </span>
          )}
        </div>
        <button type="submit" className="st-btn st-btn--primary st-btn--block st-btn--lg">{t("ساخت حساب")}</button>
      </form>
      <p className="st-auth__switch">{t("قبلاً ثبت‌نام کرده‌اید؟") + " "}<NavLink to={`/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}>{t("وارد شوید")}</NavLink>
      </p>
    </AuthShell>
  );
}
