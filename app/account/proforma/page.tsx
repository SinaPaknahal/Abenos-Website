"use client";

import { DEFAULT_PROFORMA_TAX } from "@/site/storeControl";
import { company } from "@/content/site";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useProformas } from "@/store/proformas";
import { useSiteLanguage } from "@/lib/site-language";
import { NavLink } from "@/lib/nav";

function Proforma() {
  const params = useSearchParams();
  const { t, number, language } = useSiteLanguage();
  const id = params.get("id") ?? "";
  const result = useProformas(id);
  if (!result) return <p className="container section" role="status">در حال دریافت پیش‌فاکتور…</p>;
  if (result.error) return <p className="container section" role="alert">دریافت پیش‌فاکتور انجام نشد.</p>;
  const order = result.orders.find((order) => order.id === id && order.status === "proforma");
  if (!order) return <p className="container section">{t("پیش‌فاکتور پیدا نشد.")}</p>;
  const rial = (value: number) => number(Math.round(value * 10));
  const date = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "Asia/Tehran" }).format(order.at);
  return <article className="container section proforma-sheet" data-template={order.template ?? "classic"}>
    <header className="proforma-sheet__masthead">
      <img className="proforma-sheet__logo" src="/proforma/logo.png" alt={t("آبنوس پالایش")} />
      <div className="proforma-sheet__title">
        <h1>{t("پیش‌فاکتور")}</h1>
        <strong>{t("شناسه مدرک")} <bdi>MS-FR-04</bdi></strong>
      </div>
      <dl>
        <dt>{t("شماره پیش‌فاکتور")}</dt><dd><bdi>{order.id}</bdi></dd>
        <dt>{t("تاریخ")}</dt><dd>{date}</dd>
        <dt>{t("خریدار")}</dt><dd>{order.buyer ?? order.address.receiver}</dd>
        <dt>{t("تلفن")}</dt><dd><bdi>{order.address.phone}</bdi></dd>
        <dt>{t("آدرس")}</dt><dd>{[order.address.province, order.address.city, order.address.line].filter(Boolean).join("، ") || "—"}</dd>
      </dl>
    </header>
    <div className="proforma-sheet__table"><table>
      <colgroup>{[8, 31, 12, 11, 18, 20].map((width) => <col key={width} style={{ width: width + "%" }} />)}</colgroup>
      <thead><tr>{[["ردیف","No"], ["شرح کالا","DESCRIPTION"], ["تعداد / مقدار","QTY"], ["واحد","UNIT"], ["قیمت واحد (ریال)","UNIT PRICE"], ["مبلغ کل (ریال)","TOTAL PRICE"]].map(([label, english]) => <th key={label} scope="col">{t(label)}{language === "fa" && <small lang="en">{english}</small>}</th>)}</tr></thead>
      <tbody>{order.lines.map((line, index) => <tr key={line.slug}>
        {[["ردیف", number(index + 1)], ["شرح کالا", t(line.name)], ["تعداد / مقدار", number(line.qty)], ["واحد", t("عدد")], ["قیمت واحد (ریال)", rial(line.price)], ["مبلغ کل (ریال)", rial(line.price * line.qty)]].map(([label, value]) => <td key={label} data-label={t(label)}>{value}</td>)}
      </tr>)}</tbody>
      <tfoot>
        {(order.discount ?? 0) > 0 && <tr><th colSpan={5}>{t("تخفیف")}</th><td>{rial(order.discount!)}</td></tr>}
        <tr><th colSpan={5}>{t("جمع کالاها")}</th><td>{rial(order.subtotal + (order.discount ?? 0))}</td></tr>
        {order.shipping > 0 && <tr><th colSpan={5}>{t("هزینه ارسال")}</th><td>{rial(order.shipping)}</td></tr>}
        <tr><th colSpan={5}>{t("مالیات بر ارزش افزوده")} ({number(order.taxPercent ?? DEFAULT_PROFORMA_TAX)}٪)</th><td>{rial(order.vat)}</td></tr>
        <tr><th colSpan={5}>{t("مبلغ قابل پرداخت با احتساب مالیات بر ارزش افزوده")} ({number(order.taxPercent ?? DEFAULT_PROFORMA_TAX)}٪)</th><td>{rial(order.total)}</td></tr>
      </tfoot>
    </table></div>
    <div className="proforma-sheet__notes">
      <p>{t("پیش‌فاکتور صرفاً جهت اطلاع است.")}</p>
      {!order.shipping && <p>{t("هزینهٔ حمل در این پیش‌فاکتور محاسبه نشده است.")}</p>}
    </div>
    <footer className="proforma-sheet__footer">
      <p>{t("دفتر مرکزی")} · {t(company.contact.address)}<br />{t("تلفن")} <bdi dir="ltr">{company.contact.phone}</bdi> · {t("فکس")} <bdi dir="ltr">021 44477965</bdi></p>
      <p>{t("با تشکر")}<br /><strong>{t("آبنوس پالایش")}</strong></p>
    </footer>
    <div className="proforma-sheet__actions">
      <button className="btn btn--primary" type="button" onClick={() => window.print()}>{t("چاپ پیش‌فاکتور")}</button>
      <NavLink className="btn btn--outline" to="/account?tab=proformas">{t("پیش‌فاکتورها")}</NavLink>
    </div>
  </article>;
}

export default function Page() {
  return <Suspense><Proforma /></Suspense>;
}
