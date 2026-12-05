"use client";

import { useNotification } from "@/components/Notifications";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Store: account area (frontend only). Overview, orders and profile, with an
 * account side navigation. Tabs follow `?tab=orders|profile` so they can be linked.
 */
import { useState, type FormEvent } from "react";
import { getProduct } from "@/content/products";
import { ProductVisual } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { faDigits, faNumber, toLatinDigits } from "@/lib/format";
import { useAccount, ORDER_STATUS, type Order } from "@/store/account";
import { useCart } from "@/store/cart";
import { Field, isPhone } from "./AuthViews";
import { toman } from "./CartView";

const TABS = [
  { id: "overview", label: "پیشخوان", icon: "layers" },
  { id: "orders", label: "سفارش‌ها", icon: "box" },
  { id: "profile", label: "اطلاعات حساب", icon: "user" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const faDate = (t: number) => new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" }).format(t);

export function AccountView() {
  const { t } = useSiteLanguage();
  const translateTab = t;
  const account = useAccount();
  const cart = useCart();
  const { path, push } = useNav();
  const fromUrl = new URLSearchParams(path.split("?")[1] ?? "").get("tab");
  const tab: TabId = TABS.some((t) => t.id === fromUrl) ? (fromUrl as TabId) : "overview";
  const go = (t: TabId) => push(t === "overview" ? "/account" : `/account?tab=${t}`);

  if (!account.ready) return <div className="store st-page" aria-busy="true" />;

  if (!account.user)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow">
          <div className="st-empty st-empty--page">
            <span className="st-empty__icon">
              <Icon name="user" size={28} />
            </span>
            <h1 className="st-h2">{t("برای دیدن حساب کاربری وارد شوید")}</h1>
            <p>{t("سفارش‌ها، پیش‌فاکتورها و اطلاعات تماس شما اینجا نمایش داده می‌شود.")}</p>
            <div className="st-cta__actions">
              <NavLink to="/login?next=/account" className="st-btn st-btn--primary">{t("ورود")}</NavLink>
              <NavLink to="/register?next=/account" className="st-btn st-btn--outline">{t("ثبت‌نام")}</NavLink>
            </div>
          </div>
        </div>
      </div>
    );

  const u = account.user;
  const initials = u.name.trim().charAt(0);
  const signOut = () => {
    account.signOut();
    push("/");
  };

  return (
    <div className="store st-page">
      <div className="st-wrap st-flow">
        <nav className="st-crumbs" aria-label={t("مسیر صفحه")}>
          <NavLink to="/">{t("خانه")}</NavLink>
          <Icon name="chevron" size={14} aria-hidden="true" />
          <span aria-current="page">{t("حساب کاربری")}</span>
        </nav>

        <div className="st-account">
          <aside className="st-acnav" aria-label={t("منوی حساب")}>
            <div className="st-acnav__user">
              <span className="st-avatar" aria-hidden="true">
                {t(initials)}
              </span>
              <div>
                <strong>{t(u.name)}</strong>
                <span className="st-muted st-small">{t(u.company ?? "حساب شخصی")}</span>
              </div>
            </div>
            <ul>
              {TABS.map((t) => (
                <li key={t.id}>
                  <button type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
                    <Icon name={t.icon} size={18} /> {translateTab(t.label)}
                    {t.id === "orders" && account.orders.length > 0 && <span className="st-acnav__n num">{faDigits(account.orders.length)}</span>}
                  </button>
                </li>
              ))}
              <li>
                <NavLink to="/cart">
                  <Icon name="cart" size={18} />{" " + t("سبد خرید")}{cart.count > 0 && <span className="st-acnav__n num">{faDigits(cart.count)}</span>}
                </NavLink>
              </li>
              <li>
                <button type="button" className="st-acnav__out" onClick={signOut}>
                  <Icon name="logout" size={18} />{" " + t("خروج از حساب")}</button>
              </li>
            </ul>
          </aside>

          <section className="st-acmain" aria-label={t(TABS.find((t) => t.id === tab)!.label)}>
            {tab === "overview" && (
              <>
                <div className="st-pagehead">
                  <h1 className="st-title st-title--sm">{t("سلام،") + " "}{t(u.name.split(" ")[0])}</h1>
                  <span className="st-muted st-small">{t("عضو از") + " "}{faDate(u.since)}</span>
                </div>
                <div className="st-stats">
                  <div>
                    <span className="st-muted st-small">{t("سفارش‌ها")}</span>
                    <strong className="num">{faDigits(account.orders.length)}</strong>
                  </div>
                  <div>
                    <span className="st-muted st-small">{t("در حال بررسی")}</span>
                    <strong className="num">{faDigits(account.orders.filter((o) => o.status === "review").length)}</strong>
                  </div>
                  <div>
                    <span className="st-muted st-small">{t("کالا در سبد")}</span>
                    <strong className="num">{faDigits(cart.count)}</strong>
                  </div>
                </div>
                <div className="st-panel">
                  <div className="st-block__head">
                    <h2 className="st-h3">{t("آخرین سفارش")}</h2>
                    {account.orders.length > 1 && (
                      <button type="button" className="st-link" onClick={() => go("orders")}>{t("همه سفارش‌ها") + " "}<Icon name="arrow" size={16} className="arrow" />
                      </button>
                    )}
                  </div>
                  {account.orders[0] ? <OrderCard order={account.orders[0]} /> : <NoOrders />}
                </div>
                <div className="st-callout">
                  <Icon name="phone" />
                  <p>{t("برای پروژه‌های صنعتی، کارشناس فنی آبنوس پس از دریافت آنالیز آب، پیکربندی و پیش‌فاکتور اختصاصی ارسال می‌کند.")}</p>
                  <NavLink to="/#contact" className="st-btn st-btn--outline st-btn--sm">{t("تماس با کارشناس")}</NavLink>
                </div>
              </>
            )}

            {tab === "orders" && (
              <>
                <div className="st-pagehead">
                  <h1 className="st-title st-title--sm">{t("سفارش‌ها")}</h1>
                </div>
                {account.orders.length ? (
                  <div className="st-flow">
                    {account.orders.map((o) => (
                      <OrderCard key={o.id} order={o} />
                    ))}
                  </div>
                ) : (
                  <NoOrders />
                )}
              </>
            )}

            {tab === "profile" && <Profile />}
          </section>
        </div>
        <p className="st-sample">{t("پیش‌نمایش طراحی: اطلاعات حساب و سفارش‌ها فقط در همین مرورگر ذخیره می‌شوند.")}</p>
      </div>
    </div>
  );
}

function NoOrders() {
  const { t } = useSiteLanguage();
  return (
    <div className="st-empty">
      <Icon name="box" size={26} />
      <p>{t("هنوز سفارشی ثبت نکرده‌اید.")}</p>
      <NavLink to="/products" className="st-btn st-btn--outline">{t("مشاهده فروشگاه")}</NavLink>
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const { t } = useSiteLanguage();
  return (
    <article className="st-order">
      <header className="st-order__head">
        <div>
          <strong className="latin">{t(o.id)}</strong>
          <span className="st-muted st-small">{faDate(o.at)}</span>
        </div>
        <span className={`st-status st-status--${o.status}`}>{t(ORDER_STATUS[o.status])}</span>
      </header>
      <ul className="st-order__items">
        {o.lines.map((l) => {
          const p = getProduct(l.slug);
          return (
            <li key={l.slug}>
              {p && <ProductVisual product={p} size="sm" />}
              <span>
                {p ? <NavLink to={`/products/${l.slug}`}>{t(l.name)}</NavLink> : t(l.name)}
                <small className="st-muted num"> × {faNumber(l.qty)}</small>
              </span>
            </li>
          );
        })}
      </ul>
      <footer className="st-order__foot">
        <span className="st-muted st-small">
          {t(o.shippingMethod)} · {o.payment === "proforma" ? t("پیش‌فاکتور") : o.payment === "online" ? t("پرداخت آنلاین") : t("واریز به حساب")}
        </span>
        <span>{t("مبلغ کل:") + " "}<strong>{toman(o.total)}</strong>
        </span>
      </footer>
    </article>
  );
}

function Profile() {
  const notify = useNotification();
  const { t } = useSiteLanguage();
  const account = useAccount();
  const u = account.user!;
  const [f, setF] = useState({ name: u.name, phone: u.phone, email: u.email, company: u.company ?? "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof f, string>>>({});
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (f.name.trim().length < 3) err.name = "نام را وارد کنید.";
    if (f.phone && !isPhone(f.phone)) err.phone = "شماره موبایل معتبر نیست.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) err.email = "ایمیل معتبر وارد کنید.";
    setErrors(err);
    if (Object.keys(err).length) return;
    account.update({ name: f.name.trim(), phone: toLatinDigits(f.phone), email: f.email.trim(), company: f.company.trim() || undefined });
    notify({ tone: "success", message: t("تغییرات حساب ذخیره شد.") });
  };

  return (
    <>
      <div className="st-pagehead">
        <h1 className="st-title st-title--sm">{t("اطلاعات حساب")}</h1>
      </div>
      <form className="st-panel st-form" onSubmit={submit} noValidate>
        <div className="st-fields">
          <Field label={t("نام و نام خانوادگی")} value={f.name} onChange={set("name")} error={t(errors.name)} autoComplete="name" />
          <Field label={t("نام شرکت یا سازمان")} value={f.company} onChange={set("company")} autoComplete="organization" optional />
          <Field label={t("شماره موبایل")} value={f.phone} onChange={set("phone")} error={t(errors.phone)} autoComplete="tel" inputMode="tel" dir="ltr" />
          <Field label={t("ایمیل")} type="email" value={f.email} onChange={set("email")} error={t(errors.email)} autoComplete="email" dir="ltr" />
        </div>
        <div className="st-form__row">
          <button type="submit" className="st-btn st-btn--primary">{t("ذخیره تغییرات")}</button>

        </div>
      </form>
    </>
  );
}
