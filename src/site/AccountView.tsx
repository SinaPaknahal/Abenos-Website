"use client";

import { useNotification } from "@/components/Notifications";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Store: account area (frontend only). Overview, orders and profile, with an
 * account side navigation. Tabs follow `?tab=orders|profile` so they can be linked.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getProduct } from "@/content/products";
import { ProductVisual } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink, useNav } from "@/lib/nav";
import { toLatinDigits } from "@/lib/format";
import { useAccount, ORDER_STATUS, type Order, type User } from "@/store/account";
import { useProformas } from "@/store/proformas";
import { useCart } from "@/store/cart";
import { Field, isPhone } from "./AuthViews";
import { Rial } from "./CartView";

const TABS = [
  { id: "overview", label: "پیشخوان", icon: "layers" },
  { id: "orders", label: "سفارش‌ها", icon: "box" },
  { id: "proformas", label: "پیش‌فاکتورها", icon: "doc" },
  { id: "profile", label: "اطلاعات حساب", icon: "user" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const siteDate = (t: number, language: string) => new Intl.DateTimeFormat(language, { year: "numeric", month: "long", day: "numeric" }).format(t);

export function AccountView() {
  const { t, language, digits: faDigits, number: faNumber } = useSiteLanguage();
  const translateTab = t;
  const account = useAccount();
  const cart = useCart();
  const orders = account.orders.filter((order) => order.payment !== "proforma" && order.status !== "proforma");
  const proformaResult = useProformas();
  const proformas = proformaResult?.orders ?? [];
  const history = { orders, proformas };
  const { path, push, replace } = useNav();
  const departingUser = useRef<User | null>(null);
  const fromUrl = new URLSearchParams(path.split("?")[1] ?? "").get("tab");
  const tab: TabId = TABS.some((t) => t.id === fromUrl) ? (fromUrl as TabId) : "overview";
  const go = (t: TabId) => push(t === "overview" ? "/account" : `/account?tab=${t}`);

  useEffect(() => {
    if (account.ready && !account.user && !departingUser.current) {
      replace(`/login?next=${encodeURIComponent(path)}`);
    }
  }, [account.ready, account.user, path, replace]);

  const u = account.user ?? departingUser.current;
  if (!account.ready || !u) return null;

  const initials = u.name.trim().charAt(0);
  const signOut = () => {
    if (departingUser.current) return;
    departingUser.current = u;
    account.signOut();
    replace("/products");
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
          <header className="st-acwelcome">
            <div className="st-acwelcome__identity">
              <span className="st-avatar" aria-hidden="true">
                {initials && /\p{L}/u.test(initials) ? t(initials) : <Icon name="user" size={21} />}
              </span>
              <div className="st-acwelcome__copy">
                <h1 className="st-title st-title--sm"><bdi>{t(u.name)}</bdi></h1>
                <span className="st-muted st-small">{t("عضو از") + " "}{siteDate(u.since, language)}</span>
              </div>
            </div>
            <button type="button" className="st-acnav__out" onClick={signOut}>
              <Icon name="logout" size={18} />{" " + t("خروج از حساب")}</button>
          </header>
          <nav className="st-acnav" aria-label={t("منوی حساب")}>
            <ul>
              {TABS.map((t) => (
                <li key={t.id}>
                  <button type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
                    <Icon name={t.icon} size={18} /> {translateTab(t.label)}
                    {(t.id === "orders" || t.id === "proformas") && history[t.id].length > 0 && <span className="st-acnav__n num">{faDigits(history[t.id].length)}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <section className="st-acmain" aria-label={t(TABS.find((t) => t.id === tab)!.label)}>
            {tab === "overview" && (
              <>
                <div className="st-stats">
                  <button type="button" onClick={() => go("orders")}>
                    <span className="st-stats__icon"><Icon name="box" aria-hidden="true" /></span>
                    <span className="st-muted st-small">{t("سفارش‌ها")}</span>
                    <strong className="num">{faDigits(orders.length)}</strong>
                  </button>
                  <div>
                    <span className="st-stats__icon"><Icon name="clock" aria-hidden="true" /></span>
                    <span className="st-muted st-small">{t("در حال بررسی")}</span>
                    <strong className="num">{faDigits(orders.filter((o) => o.status === "review").length)}</strong>
                  </div>
                  <NavLink to="/cart">
                    <span className="st-stats__icon"><Icon name="cart" aria-hidden="true" /></span>
                    <span className="st-muted st-small">{t("کالا در سبد")}</span>
                    <strong className="num">{faDigits(cart.count)}</strong>
                  </NavLink>
                </div>
                <div className="st-panel st-account__latest">
                  <div className="st-block__head">
                    <h2 className="st-h3">{t("آخرین سفارش")}</h2>
                    {orders.length > 1 && (
                      <button type="button" className="st-link" onClick={() => go("orders")}>{t("همه سفارش‌ها") + " "}<Icon name="arrow" size={16} className="arrow" />
                      </button>
                    )}
                  </div>
                  {orders[0] ? <OrderCard order={orders[0]} /> : <NoOrders />}
                </div>
              </>
            )}

            {(tab === "orders" || tab === "proformas") && (
              <>
                <div className="st-pagehead">
                  <h2 className="st-title st-title--sm">{t(tab === "proformas" ? "پیش‌فاکتورها" : "سفارش‌ها")}</h2>
                </div>
                {history[tab].length ? (
                  <div className="st-flow">
                    {history[tab].map((o) => (
                      <OrderCard key={o.id} order={o} />
                    ))}
                  </div>
                ) : (
                  tab === "proformas" ? <p className="st-panel" role="status">{!proformaResult ? "در حال دریافت پیش‌فاکتورها…" : proformaResult.error ? "دریافت پیش‌فاکتورها انجام نشد." : t("هنوز پیش‌فاکتوری ثبت نشده است.")}</p> : <NoOrders />
                )}
              </>
            )}

            {tab === "profile" && <Profile user={u} />}
          </section>
        </div>
        <p className="st-sample">{t("پیش‌نمایش طراحی: اطلاعات حساب و سفارش‌ها فقط در همین مرورگر ذخیره می‌شوند.")}</p>
      </div>
    </div>
  );
}

function NoOrders() {
  const { t, language, digits: faDigits, number: faNumber } = useSiteLanguage();
  return (
    <div className="st-empty">
      <Icon name="box" size={26} />
      <p>{t("هنوز سفارشی ثبت نکرده‌اید.")}</p>
      <NavLink to="/products" className="st-btn st-btn--outline">{t("مشاهده فروشگاه")}</NavLink>
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const { t, language, digits: faDigits, number: faNumber } = useSiteLanguage();
  return (
    <article className="st-order">
      <header className="st-order__head">
        <div>
          <strong className="latin">{t(o.id)}</strong>
          <span className="st-muted st-small">{siteDate(o.at, language)}</span>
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
        {o.status === "proforma" && <NavLink className="st-btn st-btn--outline" to={"/account/proforma?id=" + o.id}>{t("دریافت پیش‌فاکتور")}</NavLink>}
        <span className="st-muted st-small">
          {o.shippingMethod && <>{t(o.shippingMethod)} · </>}{o.payment === "proforma" ? t("پیش‌فاکتور") : o.payment === "online" ? t("پرداخت آنلاین") : t("واریز به حساب")}
        </span>
        <span>{t("مبلغ کل:") + " "}<strong><Rial value={o.total} /></strong>
        </span>
      </footer>
    </article>
  );
}

function Profile({ user: u }: { user: User }) {
  const notify = useNotification();
  const { t, language, digits: faDigits, number: faNumber } = useSiteLanguage();
  const account = useAccount();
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
