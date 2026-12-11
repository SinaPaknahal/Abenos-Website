"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useNotification } from "@/components/Notifications";
import { Icon } from "@/components/ui";
import { recordRate } from "./pricingActions";
import { GroupedPriceInput } from "./ProductPriceInput";
import { currencies } from "./currencies";

const number = new Intl.NumberFormat("fa-IR");
const time = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" });
const coreCodes = new Set<string>(currencies.map(({ code }) => code));
type Rate = { id: string; currency: string; price: string; actor: string; recorded_at: string };
type History = { id: string; slug: string; actor: string; previous: string; price: string; changed_at: string; name?: string };

export function RateDesk({ rates }: { rates: Rate[] }) {
  const [pending, start] = useTransition();
  const [currency, setCurrency] = useState<string>(currencies[0].code);
  const [price, setPrice] = useState(() => { const rate = rates.find(({ currency }) => currency === currencies[0].code); return rate ? String(Number(rate.price) * 10) : ""; });
  const notify = useNotification();
  const otherCodes = [...new Set(rates.map((rate) => rate.currency))].filter((code) => !coreCodes.has(code));
  return <section className="admin-panel admin-change-desk" id="manual-rates">
    <h2>ثبت دستی نرخ ارز</h2>
    <p className="support-muted">نرخ ثبت‌شده برای بازبینی قیمت‌هاست. قیمت محصولات از صفحهٔ مدیریت قیمت تغییر می‌کند.</p>
    <form className="admin-table-tools admin-rate-form" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      values.set("price", price);
      start(async () => {
        try {
          const result = await recordRate(values);
          notify({ tone: result.ok ? "success" : "error", message: result.message });
        } catch { notify({ tone: "error", message: "ثبت نرخ انجام نشد." }); }
      });
    }}>
      <label>نوع ارز<select name={currency === "other" ? undefined : "currency"} value={currency} disabled={pending} onChange={(event) => {
        const code = event.target.value;
        setCurrency(code);
        const existing = rates.find((rate) => rate.currency === code);
        setPrice(existing ? String(Number(existing.price) * 10) : "");
      }}>
        {currencies.map(({ code, label }) => <option key={code} value={code}>{label} ({code})</option>)}
        {otherCodes.map((code) => <option key={code} value={code}>{code}</option>)}
        <option value="other">افزودن ارز دیگر</option>
      </select></label>
      {currency === "other" && <label>کد ارز<input name="currency" dir="ltr" placeholder="TRY" required pattern="[A-Za-z]{3}" maxLength={3} disabled={pending} /></label>}
      <label>نرخ (ریال)<GroupedPriceInput value={price} onValueChange={setPrice} placeholder="مثلاً ۳٬۰۲۰٬۰۰۰" required disabled={pending} /></label>
      <button className="admin-primary" disabled={pending}>ثبت نرخ</button>
    </form>
    {rates.length ? <ul className="manual-rate-history" aria-label="نرخ‌های ثبت‌شده">{rates.slice(0, 40).map((rate, index) => {
      const previous = rates.slice(index + 1).find((row) => row.currency === rate.currency);
      const change = previous && Number(previous.price) > 0 ? Math.round((Number(rate.price) / Number(previous.price) - 1) * 1000) / 10 : null;
      const recorded = new Date(rate.recorded_at);
      return <li key={rate.id}>
        <div className="manual-rate-name"><bdi>{rate.currency}</bdi><strong>{currencies.find(({ code }) => code === rate.currency)?.label ?? ""}</strong></div>
        <div className="manual-rate-value"><strong>{number.format(Number(rate.price) * 10)} <small>ریال</small></strong>
          {change !== null && <bdi className="manual-rate-change" data-trend={Math.sign(change)} title="تغییر نسبت به نرخ دستی قبلی">{change > 0 ? "+" : ""}{number.format(change)}٪</bdi>}
        </div>
        <div className="manual-rate-meta"><time dateTime={rate.recorded_at}><Icon name="clock" aria-hidden="true" />{time.format(recorded)}</time><span><Icon name="user" aria-hidden="true" /><bdi>{rate.actor}</bdi></span></div>
      </li>;
    })}</ul> : <p className="support-muted">هنوز نرخ دستی ثبت نشده است.</p>}
  </section>;
}

export function PriceHistory({ rows, current = 1, last = 1, total = rows.length }: { rows: History[]; current?: number; last?: number; total?: number }) {
  return <section className="admin-panel price-history" id="price-history" aria-labelledby="price-history-title">
    <header className="price-history-head">
      <Icon name="clock" aria-hidden="true" />
      <div><h2 id="price-history-title">تغییرات ثبت‌شده</h2><p>برای بازگردانی، ابتدا مبلغ قبلی را مرور و سپس تأیید کنید.</p></div>
      {total > 0 && <small>{number.format(total)} تغییر ثبت‌شده</small>}
    </header>
    {rows.length ? <ul className="price-history-list">{rows.map((entry) => {
      const date = new Date(entry.changed_at);
      return <li key={entry.id}>
        <div className="price-history-product">
          <strong>{entry.name ?? entry.slug}</strong>
          <div><time dateTime={date.toISOString()}>{time.format(date)}</time><bdi>{entry.actor}</bdi></div>
        </div>
        <dl>
          <div><dt>قیمت قبلی</dt><dd>{number.format(Number(entry.previous) * 10)} <small>ریال</small></dd></div>
          <div><dt>قیمت ثبت‌شده</dt><dd>{number.format(Number(entry.price) * 10)} <small>ریال</small></dd></div>
        </dl>
        {entry.name && <Link className="new-product-secondary" href={"/admin?view=prices&restore=" + entry.id}>آماده‌سازی بازگردانی</Link>}
      </li>;
    })}</ul> : <p className="admin-empty">هنوز تغییر قیمتی ثبت نشده است.</p>}
    <SeoListPager current={current} last={last} href="/admin?view=price-history" />
  </section>;
}
import { SeoListPager } from "./SeoListPager";
