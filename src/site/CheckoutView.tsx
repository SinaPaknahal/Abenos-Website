"use client";

import { useNotification } from "@/components/Notifications";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Store: checkout (design preview). Address, delivery, payment method and summary.
 * Nothing is charged or sent: the order is saved locally and shown in the account.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ProductVisual } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { toLatinDigits } from "@/lib/format";
import { useCart, cartTotals } from "@/store/cart";
import { proformaTotals } from "@/store/pricing";
import { useAccount, type Order } from "@/store/account";
import { StoreCrumbs, SummaryRows, Rial } from "./CartView";
import { Field, isPhone } from "./AuthViews";
import { DEFAULT_PROFORMA_TAX } from "@/site/storeControl";
import { useStoreSalesOpen, useStoreSettings } from "./StoreSettingsProvider";
import iranLocations from "@/content/iran-locations.json";

const citiesByProvince: Readonly<Record<string, readonly string[]>> = iranLocations;
const provinces = Object.keys(citiesByProvince);

const DELIVERY = [
  { id: "freight", label: "ارسال باربری", hint: "۳ تا ۷ روز کاری، سراسر کشور" },
  { id: "pickup", label: "تحویل حضوری از انبار", hint: "هماهنگی تلفنی پس از آماده‌سازی" },
] as const;
const PAYMENT = [
  { id: "online", label: "پرداخت آنلاین", hint: "درگاه بانکی (در این پیش‌نمایش غیرفعال)" },
  { id: "proforma", label: "دریافت پیش‌فاکتور", hint: "برای شرکت‌ها و سازمان‌ها؛ پرداخت پس از تأیید" },
  { id: "transfer", label: "واریز به حساب", hint: "شماره حساب پس از ثبت اعلام می‌شود" },
] as const;

type Form = { receiver: string; phone: string; email: string; province: string; city: string; line: string; postal: string; note: string };

function CheckoutSteps({ complete = false }: { complete?: boolean }) {
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  return (
    <ol className="st-steps" aria-label={t("مراحل خرید")}>
      <li data-done>
        <NavLink to="/cart"><Icon name="cart" aria-hidden="true" />{t("سبد خرید")}</NavLink>
      </li>
      <li data-done={complete || undefined} aria-current={complete ? undefined : "step"}>
        <span><Icon name="truck" aria-hidden="true" />{t("اطلاعات ارسال و پرداخت")}</span>
      </li>
      <li aria-current={complete ? "step" : undefined}>
        <span><Icon name="check" aria-hidden="true" />{t("ثبت نهایی")}</span>
      </li>
    </ol>
  );
}

export function CheckoutView({ verifyOnServer = false }: { verifyOnServer?: boolean } = {}) {
  const submitting = useRef(false);
  const [checking, setChecking] = useState(false);
  const notify = useNotification();
  const { t, digits: faDigits, number: faNumber } = useSiteLanguage();
  const cart = useCart();
  const settings = useStoreSettings();
  const [quotedTax, setQuotedTax] = useState<number>();
  const taxPercent = quotedTax ?? settings.proformaTax ?? DEFAULT_PROFORMA_TAX;
  const salesClosed = !useStoreSalesOpen();
  const account = useAccount();
  const [form, setForm] = useState<Form>({ receiver: "", phone: "", email: "", province: "", city: "", line: "", postal: "", note: "" });
  const [delivery, setDelivery] = useState<(typeof DELIVERY)[number]["id"]>("freight");
  const [payment, setPayment] = useState<(typeof PAYMENT)[number]["id"]>("proforma");
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [done, setDone] = useState<Order | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponPending, setCouponPending] = useState(false);

  // prefill from the signed-in profile
  useEffect(() => {
    const u = account.user;
    if (!u) return;
    const loginPhone = u.email.endsWith("@phone.local") ? u.email.slice(0, -"@phone.local".length) : "";
    setForm((f) => ({
      ...f,
      receiver: f.receiver || (/\p{L}/u.test(u.name) ? u.name : ""),
      phone: f.phone || (isPhone(u.phone) ? u.phone : isPhone(loginPhone) ? loginPhone : ""),
      email: f.email || (loginPhone ? "" : u.email),
    }));
  }, [account.user]);

  if (!cart.ready || !account.ready) return <div className="store st-page" aria-busy="true" />;

  if (done)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow st-checkout-result">
          <CheckoutSteps complete />
          <div className="st-done">
            <span className="st-done__icon">
              <Icon name="check" size={30} />
            </span>
            <h1 className="st-h2">{t(done.payment === "proforma" ? "پیش‌فاکتور آماده است" : "سفارش شما ثبت شد")}</h1>
            <p className="st-muted">{t(done.payment === "proforma" ? "شماره پیش‌فاکتور" : "شماره سفارش:") + " "}<strong className="latin">{t(done.id)}</strong>
            </p>
            <p className="st-lead">
              {done.payment === "proforma"
                ? (verifyOnServer ? <NavLink className="st-btn st-btn--primary" to={"/account/proforma?id=" + done.id}>{t("دریافت پیش‌فاکتور")}</NavLink> : t("پیش‌فاکتور"))
                : t("کارشناسان فروش برای هماهنگی ارسال با شما تماس می‌گیرند.")}
            </p>
            <div className="st-cta__actions">
              {account.user ? (
                <NavLink to={done.payment === "proforma" ? "/account?tab=proformas" : "/account?tab=orders"} className="st-btn st-btn--outline">{t("پیگیری در حساب کاربری")}</NavLink>
              ) : (
                <NavLink to="/register?next=/account" className="st-btn st-btn--primary">{t("ساخت حساب برای پیگیری")}</NavLink>
              )}
              <NavLink to="/products" className="st-btn st-btn--outline">{t("بازگشت به فروشگاه")}</NavLink>
            </div>
            <p className="st-sample">{t("این یک پیش‌نمایش طراحی است؛ هیچ پرداخت یا ارسالی انجام نشده است.")}</p>
          </div>
        </div>
      </div>
    );

  if (salesClosed) return <div className="store st-page">
    <div className="st-wrap st-empty st-empty--page">
      <h1 className="st-h2">{t("فروش آنلاین موقتاً متوقف است.")}</h1>
      <NavLink to="/cart" className="st-btn st-btn--primary">{t("سبد خرید")}</NavLink>
    </div>
  </div>;

  if (!cart.items.length)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow">
          <div className="st-empty st-empty--page">
            <h1 className="st-h2">{t("سبد خرید خالی است")}</h1>
            <NavLink to="/products" className="st-btn st-btn--primary">{t("رفتن به فروشگاه")}</NavLink>
          </div>
        </div>
      </div>
    );

  const isProforma = payment === "proforma";
  const shipping = isProforma || delivery === "pickup" ? 0 : undefined;
  const savings = coupon ? Math.round(cart.subtotal * coupon.percent / 100) : 0;
  const net = cart.subtotal - savings;
  const totals = isProforma ? proformaTotals(net, taxPercent) : cartTotals(net, shipping ?? cartTotals(cart.subtotal).shipping);
  const verifyCart = (code?: string) => fetch("/api/sale-availability/", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, items: cart.items.map(({ slug, qty, product }) => ({ slug, qty, price: product.price })) }) });
  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code || couponPending || checking) return;
    setCouponPending(true);
    try {
      const response = await verifyCart(code);
      const result = await response.json();
      if (!response.ok) {
        notify({ tone: "warning", message: result.reason === "coupon" ? "کد تخفیف معتبر یا فعال نیست." : "ابتدا وضعیت سبد خرید را دوباره بررسی کنید." });
        return;
      }
      setCoupon({ code, percent: result.percent });
      notify({ tone: "success", message: "کد تخفیف اعمال شد." });
    } catch { notify({ tone: "error", message: "بررسی کد تخفیف انجام نشد." }); }
    finally { setCouponPending(false); }
  };
  const set = (k: keyof Form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (couponPending) return;
    const err: typeof errors = {};
    if (form.receiver.trim().length < 3 || !/\p{L}/u.test(form.receiver)) err.receiver = "نام گیرنده را وارد کنید.";
    if (!isPhone(form.phone)) err.phone = "شماره موبایل معتبر نیست (مثلاً ۰۹۱۲۱۲۳۴۵۶۷).";
    if (!account.user && !/^\S+@\S+\.\S+$/.test(form.email)) err.email = "ایمیل معتبر وارد کنید.";
    if (!isProforma && delivery === "freight") {
      if (!provinces.includes(form.province)) err.province = "استان را انتخاب کنید.";
      else if (!citiesByProvince[form.province].includes(form.city)) err.city = "شهر را انتخاب کنید.";
      if (form.line.trim().length < 8) err.line = "نشانی کامل را وارد کنید.";
      if (!/^\d{10}$/.test(toLatinDigits(form.postal))) err.postal = "کد پستی ۱۰ رقمی است.";
    }
    setErrors(err);
    if (Object.keys(err).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".st-field [aria-invalid='true']")?.focus());
      return;
    }
    if (verifyOnServer) {
      if (submitting.current) return;
      submitting.current = true;
      setChecking(true);
      try {
        const proforma = payment === "proforma" ? {
          receiver: form.receiver, phone: toLatinDigits(form.phone), email: form.email, expectedPercent: coupon?.percent ?? 0, expectedTax: taxPercent, company: account.user?.company ?? "",
        } : undefined;
        const response = proforma ? await fetch("/api/sale-availability/", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: coupon?.code, proforma, items: cart.items.map(({ slug, qty, product }) => ({ slug, qty, price: product.price })) }),
        }) : await verifyCart(coupon?.code);
        if (!response.ok) {
          const { reason, taxPercent: updatedTax } = await response.json();
          if (reason === "tax") {
            setQuotedTax(updatedTax);
            notify({ tone: "warning", message: "درصد مالیات تغییر کرد. مبلغ جدید را بررسی کنید." });
            return;
          }
          if (reason === "coupon") setCoupon(null);
          notify({ tone: "warning", message: reason === "coupon" ? "کد تخفیف غیرفعال شده است. مبلغ جدید را بررسی کنید." :
            reason === "closed" ? "فروش آنلاین موقتاً بسته است." :
            reason === "price" ? "قیمت سبد تغییر کرده است. صفحه را تازه‌سازی و قیمت را دوباره بررسی کنید." :
            "موجودی یا اطلاعات سبد را دوباره بررسی کنید." });
          return;
        }
        if (!proforma) return;
        const { order } = await response.json() as { order: Order };
        cart.clear();
        setDone(order);
        window.scrollTo({ top: 0 });
        return;
      } catch {
        notify({ tone: "error", message: "بررسی سبد انجام نشد. دوباره تلاش کنید." });
        return;
      } finally { submitting.current = false; setChecking(false); }
    }
    const order = account.placeOrder({
      lines: cart.items.map((i) => ({ slug: i.slug, name: i.product.name, qty: i.qty, price: i.product.price })),
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      vat: totals.vat,
      total: totals.total,
      address: { province: form.province, city: form.city, line: form.line, postal: form.postal, receiver: form.receiver, phone: form.phone },
      shippingMethod: isProforma ? "" : DELIVERY.find((d) => d.id === delivery)!.label,
      payment,
    });
    cart.clear();
    setDone(order);
    notify({ tone: "info", message: t("سفارش آزمایشی در این مرورگر ثبت شد.") });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="store st-page">
      <div className="st-wrap st-flow">
        <StoreCrumbs here={t("ثبت سفارش")} />
        <CheckoutSteps />

        <form className="st-checkout" onSubmit={submit} noValidate>
          <div className="st-flow">
            {!account.user && (
              <div className="st-callout">
                <Icon name="user" />
                <p>{t("حساب کاربری دارید؟ برای پیگیری سفارش و دریافت پیش‌فاکتور وارد شوید، یا به‌عنوان مهمان ادامه دهید.")}</p>
                <NavLink to="/login?next=/checkout" className="st-btn st-btn--outline st-btn--sm">{t("ورود")}</NavLink>
              </div>
            )}

            <fieldset className="st-panel">
              <legend className="st-h3">{t(isProforma ? "اطلاعات خریدار" : "اطلاعات گیرنده")}</legend>
              <div className="st-fields">
                <Field label={t("نام و نام خانوادگی گیرنده")} value={form.receiver} onChange={set("receiver")} error={t(errors.receiver)} autoComplete="name" />
                <Field label={t("شماره موبایل")} value={form.phone} onChange={set("phone")} error={t(errors.phone)} autoComplete="tel" inputMode="tel" dir="ltr" />
                {!account.user && <Field label={t("ایمیل")} value={form.email} onChange={set("email")} error={t(errors.email)} autoComplete="email" type="email" dir="ltr" wide />}
              </div>
            </fieldset>

            {!isProforma && <fieldset className="st-panel">
              <legend className="st-h3">{t("روش تحویل")}</legend>
              <div className="st-options">
                {DELIVERY.map((d) => (
                  <label key={d.id} className="st-option">
                    <input type="radio" name="delivery" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                    <span>
                      <strong>{t(d.label)}</strong>
                      <small>{t(d.hint)}</small>
                    </span>
                    {d.id === "freight" && shippingFor0(cart.subtotal) && <em><Rial value={cartTotals(cart.subtotal).shipping} /></em>}
                  </label>
                ))}
              </div>
              {delivery === "freight" && (
                <div className="st-fields">
                  <Field label={t("استان")} value={form.province} options={provinces} placeholder={t("انتخاب استان")} error={t(errors.province)} autoComplete="address-level1"
                    onChange={(province) => {
                      setForm((current) => ({ ...current, province, city: "" }));
                      setErrors((current) => ({ ...current, province: undefined, city: undefined }));
                    }} />
                  <Field label={t("شهر")} value={form.city} options={citiesByProvince[form.province] ?? []} placeholder={t("انتخاب شهر")}
                    onChange={set("city")} disabled={!form.province} error={t(errors.city)} autoComplete="address-level2" />
                  <Field label={t("کد پستی")} value={form.postal} onChange={set("postal")} error={t(errors.postal)} autoComplete="postal-code" inputMode="numeric" dir="ltr" />
                  <Field label={t("نشانی کامل")} value={form.line} onChange={set("line")} error={t(errors.line)} autoComplete="street-address" wide multiline />
                </div>
              )}
            </fieldset>}

            <fieldset className="st-panel">
              <legend className="st-h3">{t("روش پرداخت")}</legend>
              <div className="st-options">
                {PAYMENT.filter((p) => !verifyOnServer || p.id === "proforma").map((p) => (
                  <label key={p.id} className="st-option">
                    <input type="radio" name="payment" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                    <span>
                      <strong>{t(p.label)}</strong>
                      <small>{t(p.hint)}</small>
                    </span>
                  </label>
                ))}
              </div>
              <Field label={t("توضیحات سفارش (اختیاری)")} value={form.note} onChange={set("note")} wide multiline placeholder={t("مثلاً نام شرکت برای فاکتور یا زمان مناسب تحویل")} />
            </fieldset>
          </div>

          <aside className="st-sumcard" aria-label={t("خلاصه سفارش")}>
            <h2 className="st-h3">{t("سفارش شما") + " "}<span className="st-muted st-small">({faDigits(cart.count)}{" " + t("کالا)")}</span>
            </h2>
            <ul className="st-minilines">
              {cart.items.map((i) => (
                <li key={i.slug}>
                  <ProductVisual product={i.product} size="sm" />
                  <span>
                    {t(i.product.name)}
                    <small className="st-muted num">× {faNumber(i.qty)}</small>
                  </span>
                  <b className="num">{faNumber(i.total * 10)}</b>
                </li>
              ))}
            </ul>
            {verifyOnServer && <div className="st-checkout-coupon">
              <Field label={t("کد تخفیف")} value={couponCode} onChange={(value) => { if (!checking && !couponPending) { setCouponCode(value); setCoupon(null); } }} />
              <button type="button" className="st-btn st-btn--outline" disabled={checking || couponPending || !couponCode.trim()} onClick={applyCoupon}>{couponPending ? "در حال بررسی…" : "اعمال کد"}</button>
              {coupon && <button type="button" className="st-btn st-btn--ghost" disabled={checking || couponPending} onClick={() => { setCoupon(null); setCouponCode(""); }}>حذف کد</button>}
            </div>}
            <SummaryRows subtotal={totals.subtotal} savings={cart.savings + savings} shipping={totals.shipping} vat={totals.vat} total={totals.total} hideFreeShipping taxPercent={isProforma ? taxPercent : undefined} />
            <button type="submit" disabled={checking || couponPending} className="st-btn st-btn--primary st-btn--block st-btn--lg">
              <Icon name={payment === "proforma" ? "doc" : "lock"} size={18} /> {t(payment === "proforma" ? "دریافت پیش‌فاکتور" : payment === "online" ? "ثبت سفارش و پرداخت" : "ثبت سفارش")}
            </button>
            <p className="st-muted st-small">{t("با ثبت سفارش، شرایط فروش و ضمانت آبنوس را می‌پذیرید.")}</p>
          </aside>
        </form>
      </div>
    </div>
  );
}

const shippingFor0 = (subtotal: number) => cartTotals(subtotal).shipping > 0;
