"use client";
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
};

export function Field({ label, value, onChange, error, hint, type = "text", autoComplete, inputMode, dir, wide, multiline, placeholder, optional }: FieldProps) {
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
        {label}
        {optional && <span className="st-muted"> (اختیاری)</span>}
      </label>
      <div className="st-field__ctl">
        {multiline ? (
          <textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input {...common} type={isPw && show ? "text" : type} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
        )}
        {isPw && (
          <button type="button" className="st-field__eye" onClick={() => setShow((s) => !s)} aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"} aria-pressed={show}>
            <Icon name={show ? "eyeOff" : "eye"} size={18} />
          </button>
        )}
      </div>
      {(error || hint) && (
        <span id={`${id}-m`} className={error ? "st-field__err" : "st-field__hint"} role={error ? "alert" : undefined}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
}

function AuthShell({ title, lead, children, aside }: { title: string; lead: string; children: React.ReactNode; aside: React.ReactNode }) {
  return (
    <div className="store st-page st-auth">
      <div className="st-wrap">
        <div className="st-auth__grid">
          <section className="st-auth__card">
            <div className="st-auth__head">
              <h1 className="st-title st-title--sm">{title}</h1>
              <p className="st-muted">{lead}</p>
            </div>
            {children}
            <p className="st-sample st-sample--inline">
              <Icon name="lock" size={14} /> پیش‌نمایش طراحی: اطلاعات فقط در همین مرورگر ذخیره می‌شود و رمز عبور نگهداری نمی‌شود.
            </p>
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

export function LoginView() {
  const account = useAccount();
  const { push } = useNav();
  const next = useNext();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [errors, setErrors] = useState<{ email?: string; pw?: string }>({});

  useEffect(() => {
    if (account.ready && account.user) push(next);
  }, [account.ready, account.user, next, push]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!isEmail(email) && !isPhone(email)) err.email = "ایمیل یا شماره موبایل معتبر وارد کنید.";
    if (pw.length < 6) err.pw = "رمز عبور دست‌کم ۶ کاراکتر است.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const id = email.trim();
    if (isPhone(id)) account.signIn(`${toLatinDigits(id)}@phone.local`, undefined);
    else account.signIn(id.toLowerCase());
  };

  return (
    <AuthShell
      title="ورود به حساب کاربری"
      lead="برای ثبت سفارش، پیگیری و دریافت پیش‌فاکتور وارد شوید."
      aside={
        <>
          <h2 className="st-h2">خرید تجهیزات تصفیه آب، ساده و شفاف</h2>
          {PERKS}
        </>
      }
    >
      <form className="st-form" onSubmit={submit} noValidate>
        <Field label="ایمیل یا شماره موبایل" value={email} onChange={setEmail} error={errors.email} autoComplete="username" dir="ltr" />
        <Field label="رمز عبور" type="password" value={pw} onChange={setPw} error={errors.pw} autoComplete="current-password" dir="ltr" />
        <div className="st-form__row">
          <label className="st-check">
            <input type="checkbox" defaultChecked />
            <span>مرا به خاطر بسپار</span>
          </label>
          <button type="button" className="st-link st-link--muted st-small" onClick={() => setErrors({ email: "بازیابی رمز در نسخه نهایی فعال می‌شود." })}>
            فراموشی رمز عبور
          </button>
        </div>
        <button type="submit" className="st-btn st-btn--primary st-btn--block st-btn--lg">
          ورود
        </button>
      </form>
      <p className="st-auth__switch">
        حساب ندارید؟ <NavLink to={`/register${next !== "/account" ? `?next=${next}` : ""}`}>ثبت‌نام کنید</NavLink>
      </p>
    </AuthShell>
  );
}

export function RegisterView() {
  const account = useAccount();
  const { push } = useNav();
  const next = useNext();
  const [f, setF] = useState({ name: "", phone: "", email: "", company: "", pw: "" });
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
    if (!isPhone(f.phone)) err.phone = "شماره موبایل معتبر نیست (مثلاً ۰۹۱۲۱۲۳۴۵۶۷).";
    if (!isEmail(f.email)) err.email = "ایمیل معتبر وارد کنید.";
    if (type === "company" && f.company.trim().length < 2) err.company = "نام شرکت یا سازمان را وارد کنید.";
    if (f.pw.length < 6) err.pw = "رمز عبور دست‌کم ۶ کاراکتر است.";
    if (!agree) err.agree = "برای ادامه، شرایط استفاده را بپذیرید.";
    setErrors(err);
    if (Object.keys(err).length) return;
    account.register({ name: f.name.trim(), phone: toLatinDigits(f.phone), email: f.email.trim().toLowerCase(), company: type === "company" ? f.company.trim() : undefined });
  };

  return (
    <AuthShell
      title="ساخت حساب کاربری"
      lead="در کمتر از یک دقیقه حساب بسازید و سفارش‌هایتان را یکجا پیگیری کنید."
      aside={
        <>
          <h2 className="st-h2">حساب شخصی یا سازمانی</h2>
          <p className="st-muted">برای شرکت‌ها، پیش‌فاکتور و فاکتور رسمی به نام سازمان صادر می‌شود.</p>
          {PERKS}
        </>
      }
    >
      <form className="st-form" onSubmit={submit} noValidate>
        <div className="st-seg" role="radiogroup" aria-label="نوع حساب">
          <button type="button" role="radio" aria-checked={type === "person"} onClick={() => setType("person")}>
            شخصی
          </button>
          <button type="button" role="radio" aria-checked={type === "company"} onClick={() => setType("company")}>
            شرکت / سازمان
          </button>
        </div>
        <Field label="نام و نام خانوادگی" value={f.name} onChange={set("name")} error={errors.name} autoComplete="name" />
        {type === "company" && <Field label="نام شرکت یا سازمان" value={f.company} onChange={set("company")} error={errors.company} autoComplete="organization" />}
        <div className="st-fields">
          <Field label="شماره موبایل" value={f.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" inputMode="tel" dir="ltr" />
          <Field label="ایمیل" type="email" value={f.email} onChange={set("email")} error={errors.email} autoComplete="email" dir="ltr" />
        </div>
        <Field label="رمز عبور" type="password" value={f.pw} onChange={set("pw")} error={errors.pw} hint="دست‌کم ۶ کاراکتر" autoComplete="new-password" dir="ltr" />
        <div>
          <label className="st-check">
            <input type="checkbox" checked={agree} onChange={(e) => (setAgree(e.target.checked), setErrors((x) => ({ ...x, agree: undefined })))} aria-invalid={errors.agree ? "true" : undefined} />
            <span>شرایط استفاده و حریم خصوصی را می‌پذیرم.</span>
          </label>
          {errors.agree && (
            <span className="st-field__err" role="alert">
              {errors.agree}
            </span>
          )}
        </div>
        <button type="submit" className="st-btn st-btn--primary st-btn--block st-btn--lg">
          ساخت حساب
        </button>
      </form>
      <p className="st-auth__switch">
        قبلاً ثبت‌نام کرده‌اید؟ <NavLink to={`/login${next !== "/account" ? `?next=${next}` : ""}`}>وارد شوید</NavLink>
      </p>
    </AuthShell>
  );
}
