import Link from "next/link";
import type { ReactNode } from "react";

import { currencies } from "./currencies";

function CurrencyFlag({ id }: { id: (typeof currencies)[number]["id"] }) {
  return (
    <svg className="admin-currency-flag" viewBox="0 0 60 36" aria-hidden="true">
      {id === "eur" && <>
        <rect width="60" height="36" fill="#003399" />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={30 + 9 * Math.sin(i * Math.PI / 6)} cy={18 + 9 * Math.cos(i * Math.PI / 6)} r="1" fill="#ffcc00" />)}
      </>}
      {id === "usd" && <>
        <path fill="#fff" d="M0 0h60v36H0z" />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} y={i * 72 / 13} width="60" height={36 / 13} fill="#b31942" />)}
        <rect width="25" height={252 / 13} fill="#233568" />
        {Array.from({ length: 9 }, (_, row) => Array.from({ length: row % 2 ? 5 : 6 }, (_, col) =>
          <circle key={row + "-" + col} cx={2.5 + col * 4 + row % 2 * 2} cy={2 + row * 1.9} r=".6" fill="#fff" />
        ))}
      </>}
      {id === "gbp" && <>
        <path fill="#012169" d="M0 0h60v36H0z" />
        <path stroke="#fff" strokeWidth="7" d="M0 0l60 36m0-36L0 36" />
        <path stroke="#c8102e" strokeWidth="2.5" d="M0 0l60 36m0-36L0 36" />
        <path stroke="#fff" strokeWidth="11" d="M30 0v36M0 18h60" />
        <path stroke="#c8102e" strokeWidth="6" d="M30 0v36M0 18h60" />
      </>}
      {id === "aed" && <>
        <path fill="#00732f" d="M0 0h60v12H0z" />
        <path fill="#fff" d="M0 12h60v12H0z" />
        <path fill="#111" d="M0 24h60v12H0z" />
        <path fill="#ff0000" d="M0 0h15v36H0z" />
      </>}
    </svg>
  );
}
type Rate = { id: string; unit: string; price: number; updated_utc: string; stale: boolean; change_pct?: number | null };
export type ManualRate = { currency: string; price: string; recorded_at: Date };
const numbers = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });
async function readRates(): Promise<Rate[]> {
  try {
    const response = await fetch("https://nerkhara.com/api/v1/latest.json", {
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 600 },
    });
    if (!response.ok) return [];
    const data: { items?: Rate[] } = await response.json();
    return Array.isArray(data?.items) ? data.items.filter((item) => item?.unit === "IRT" && Number.isFinite(item.price) && item.price > 0) : [];
  } catch {
    return [];
  }
}

const timestampFormat = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tehran" });
const percentageFormat = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 2, signDisplay: "exceptZero" });

export async function ExchangeRates({ manualRates, footer }: { manualRates?: ManualRate[]; footer?: ReactNode }) {
  const rates = await readRates();
  return (
    <section className="admin-market admin-exchange-rates" aria-labelledby="admin-market-title">
      <header><h2 id="admin-market-title">نرخ ارز بازار آزاد</h2><a href="https://nerkhara.com/en/api/" target="_blank" rel="noreferrer">منبع: نرخ‌آرا</a></header>
      <div className="admin-market-rows">
        {currencies.map(({ id, code, label }) => {
          const rate = rates.find((item) => item.id === id);
          const manual = manualRates?.find(({ currency }) => currency === code);
          const timestamp = typeof rate?.updated_utc === "string"
            ? Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/i.test(rate.updated_utc) ? rate.updated_utc : rate.updated_utc + "Z") : NaN;
          const stale = rate?.stale || (Number.isFinite(timestamp) && Date.now() - timestamp > 86400000);
          return (
            <article key={id} className="admin-currency-widget">
              <div className="admin-currency-label"><CurrencyFlag id={id} /><div>{label}<small><bdi dir="ltr">{code}</bdi></small></div></div>
              <div className="admin-currency-body">
                <div className="admin-currency-price">
                  {rate ? <><strong>{numbers.format(rate.price * 10)}</strong><span>ریال</span></> : "نرخ آنلاین در دسترس نیست"}
                </div>
                <div className="admin-exchange-meta">
                  {typeof rate?.change_pct === "number" && Number.isFinite(rate.change_pct) &&
                    <bdi title="تغییر ۲۴ ساعت" className="support-rate-change" data-down={rate.change_pct < 0}>{percentageFormat.format(rate.change_pct / 100)}</bdi>}
                  {Number.isFinite(timestamp) && <small><time dateTime={new Date(timestamp).toISOString()}>{timestampFormat.format(timestamp)}</time></small>}
                </div>
                {rate && stale && <small>آخرین نرخ دریافتی · به‌روزرسانی با تأخیر</small>}
                {manual && <small className="admin-exchange-manual">دستی · {numbers.format(Number(manual.price) * 10)} ریال <time dateTime={manual.recorded_at.toISOString()}>{timestampFormat.format(manual.recorded_at)}</time></small>}
              </div>
            </article>
          );
        })}
      </div>
      {manualRates && <div className="admin-exchange-links"><Link href="/admin?view=rates">ثبت و بازبینی نرخ</Link>{footer}</div>}
    </section>
  );
}
