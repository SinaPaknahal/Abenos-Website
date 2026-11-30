"use client";
/**
 * Store: checkout (design preview). Address, delivery, payment method and summary.
 * Nothing is charged or sent: the order is saved locally and shown in the account.
 */
import { useEffect, useState, type FormEvent } from "react";
import { ProductVisual } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { faDigits, faNumber, toLatinDigits } from "@/lib/format";
import { useCart, cartTotals } from "@/store/cart";
import { useAccount, type Order } from "@/store/account";
import { StoreCrumbs, SummaryRows, toman } from "./CartView";
import { Field, isPhone } from "./AuthViews";

const DELIVERY = [
  { id: "freight", label: "ارسال باربری", hint: "۳ تا ۷ روز کاری، سراسر کشور" },
  { id: "pickup", label: "تحویل حضوری از انبار", hint: "هماهنگی تلفنی پس از آماده‌سازی" },
] as const;
const PAYMENT = [
  { id: "online", label: "پرداخت آنلاین", hint: "درگاه بانکی (در این پیش‌نمایش غیرفعال)" },
  { id: "proforma", label: "دریافت پیش‌فاکتور", hint: "برای شرکت‌ها و سازمان‌ها؛ پرداخت پس از تأیید" },
  { id: "transfer", label: "واریز به حساب", hint: "شماره حساب پس از ثبت اعلام می‌شود" },
] as const;

type Form = { receiver: string; phone: string; email: string; city: string; line: string; postal: string; note: string };

export function CheckoutView() {
  const cart = useCart();
  const account = useAccount();
  const [form, setForm] = useState<Form>({ receiver: "", phone: "", email: "", city: "", line: "", postal: "", note: "" });
  const [delivery, setDelivery] = useState<(typeof DELIVERY)[number]["id"]>("freight");
  const [payment, setPayment] = useState<(typeof PAYMENT)[number]["id"]>("proforma");
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [done, setDone] = useState<Order | null>(null);

  // prefill from the signed-in profile
  useEffect(() => {
    const u = account.user;
    if (u) setForm((f) => ({ ...f, receiver: f.receiver || u.name, phone: f.phone || u.phone, email: f.email || u.email }));
  }, [account.user]);

  if (!cart.ready || !account.ready) return <div className="store st-page" aria-busy="true" />;

  if (done)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow">
          <div className="st-done">
            <span className="st-done__icon">
              <Icon name="check" size={30} />
            </span>
            <h1 className="st-h2">سفارش شما ثبت شد</h1>
            <p className="st-muted">
              شماره سفارش: <strong className="latin">{done.id}</strong>
            </p>
            <p className="st-lead">
              {done.payment === "proforma"
                ? "پیش‌فاکتور رسمی پس از بررسی فنی برای شما ارسال می‌شود."
                : "کارشناسان فروش برای هماهنگی ارسال با شما تماس می‌گیرند."}
            </p>
            <div className="st-cta__actions">
              {account.user ? (
                <NavLink to="/account?tab=orders" className="st-btn st-btn--primary">
                  پیگیری در حساب کاربری
                </NavLink>
              ) : (
                <NavLink to="/register?next=/account" className="st-btn st-btn--primary">
                  ساخت حساب برای پیگیری
                </NavLink>
              )}
              <NavLink to="/products" className="st-btn st-btn--outline">
                بازگشت به فروشگاه
              </NavLink>
            </div>
            <p className="st-sample">این یک پیش‌نمایش طراحی است؛ هیچ پرداخت یا ارسالی انجام نشده است.</p>
          </div>
        </div>
      </div>
    );

  if (!cart.items.length)
    return (
      <div className="store st-page">
        <div className="st-wrap st-flow">
          <div className="st-empty st-empty--page">
            <h1 className="st-h2">سبد خرید خالی است</h1>
            <NavLink to="/products" className="st-btn st-btn--primary">
              رفتن به فروشگاه
            </NavLink>
          </div>
        </div>
      </div>
    );

  const shipping = delivery === "pickup" ? 0 : undefined;
  const t = cartTotals(cart.subtotal, shipping);
  const set = (k: keyof Form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (form.receiver.trim().length < 3) err.receiver = "نام گیرنده را وارد کنید.";
    if (!isPhone(form.phone)) err.phone = "شماره موبایل معتبر نیست (مثلاً ۰۹۱۲۱۲۳۴۵۶۷).";
    if (!account.user && !/^\S+@\S+\.\S+$/.test(form.email)) err.email = "ایمیل معتبر وارد کنید.";
    if (delivery === "freight") {
      if (!form.city.trim()) err.city = "شهر را وارد کنید.";
      if (form.line.trim().length < 8) err.line = "نشانی کامل را وارد کنید.";
      if (!/^\d{10}$/.test(toLatinDigits(form.postal))) err.postal = "کد پستی ۱۰ رقمی است.";
    }
    setErrors(err);
    if (Object.keys(err).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".st-field [aria-invalid='true']")?.focus());
      return;
    }
    const order = account.placeOrder({
      lines: cart.items.map((i) => ({ slug: i.slug, name: i.product.name, qty: i.qty, price: i.product.price })),
      subtotal: t.subtotal,
      shipping: t.shipping,
      vat: t.vat,
      total: t.total,
      address: { city: form.city, line: form.line, postal: form.postal, receiver: form.receiver, phone: form.phone },
      shippingMethod: DELIVERY.find((d) => d.id === delivery)!.label,
      payment,
    });
    cart.clear();
    setDone(order);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="store st-page">
      <div className="st-wrap st-flow">
        <StoreCrumbs here="ثبت سفارش" />
        <ol className="st-steps" aria-label="مراحل خرید">
          <li data-done>
            <NavLink to="/cart">سبد خرید</NavLink>
          </li>
          <li aria-current="step">اطلاعات ارسال و پرداخت</li>
          <li>ثبت نهایی</li>
        </ol>

        <form className="st-checkout" onSubmit={submit} noValidate>
          <div className="st-flow">
            {!account.user && (
              <div className="st-callout">
                <Icon name="user" />
                <p>
                  حساب کاربری دارید؟ برای پیگیری سفارش و دریافت پیش‌فاکتور وارد شوید، یا به‌عنوان مهمان ادامه دهید.
                </p>
                <NavLink to="/login?next=/checkout" className="st-btn st-btn--outline st-btn--sm">
                  ورود
                </NavLink>
              </div>
            )}

            <fieldset className="st-panel">
              <legend className="st-h3">اطلاعات گیرنده</legend>
              <div className="st-fields">
                <Field label="نام و نام خانوادگی گیرنده" value={form.receiver} onChange={set("receiver")} error={errors.receiver} autoComplete="name" />
                <Field label="شماره موبایل" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" inputMode="tel" dir="ltr" />
                {!account.user && <Field label="ایمیل" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" type="email" dir="ltr" wide />}
              </div>
            </fieldset>

            <fieldset className="st-panel">
              <legend className="st-h3">روش تحویل</legend>
              <div className="st-options">
                {DELIVERY.map((d) => (
                  <label key={d.id} className="st-option">
                    <input type="radio" name="delivery" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                    <span>
                      <strong>{d.label}</strong>
                      <small>{d.hint}</small>
                    </span>
                    <em>{d.id === "pickup" || !shippingFor0(cart.subtotal) ? "رایگان" : toman(cartTotals(cart.subtotal).shipping)}</em>
                  </label>
                ))}
              </div>
              {delivery === "freight" && (
                <div className="st-fields">
                  <Field label="استان و شهر" value={form.city} onChange={set("city")} error={errors.city} autoComplete="address-level2" />
                  <Field label="کد پستی" value={form.postal} onChange={set("postal")} error={errors.postal} autoComplete="postal-code" inputMode="numeric" dir="ltr" />
                  <Field label="نشانی کامل" value={form.line} onChange={set("line")} error={errors.line} autoComplete="street-address" wide multiline />
                </div>
              )}
            </fieldset>

            <fieldset className="st-panel">
              <legend className="st-h3">روش پرداخت</legend>
              <div className="st-options">
                {PAYMENT.map((p) => (
                  <label key={p.id} className="st-option">
                    <input type="radio" name="payment" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                    <span>
                      <strong>{p.label}</strong>
                      <small>{p.hint}</small>
                    </span>
                  </label>
                ))}
              </div>
              <Field label="توضیحات سفارش (اختیاری)" value={form.note} onChange={set("note")} wide multiline placeholder="مثلاً نام شرکت برای فاکتور یا زمان مناسب تحویل" />
            </fieldset>
          </div>

          <aside className="st-sumcard" aria-label="خلاصه سفارش">
            <h2 className="st-h3">
              سفارش شما <span className="st-muted st-small">({faDigits(cart.count)} کالا)</span>
            </h2>
            <ul className="st-minilines">
              {cart.items.map((i) => (
                <li key={i.slug}>
                  <ProductVisual product={i.product} size="sm" />
                  <span>
                    {i.product.name}
                    <small className="st-muted num">× {faNumber(i.qty)}</small>
                  </span>
                  <b className="num">{faNumber(i.total)}</b>
                </li>
              ))}
            </ul>
            <SummaryRows subtotal={t.subtotal} savings={cart.savings} shipping={t.shipping} vat={t.vat} total={t.total} />
            <button type="submit" className="st-btn st-btn--primary st-btn--block st-btn--lg">
              <Icon name="lock" size={18} /> {payment === "online" ? "ثبت سفارش و پرداخت" : "ثبت سفارش"}
            </button>
            <p className="st-muted st-small">با ثبت سفارش، شرایط فروش و ضمانت آبنوس را می‌پذیرید.</p>
          </aside>
        </form>
      </div>
    </div>
  );
}

const shippingFor0 = (subtotal: number) => cartTotals(subtotal).shipping > 0;
