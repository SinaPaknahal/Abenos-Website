"use client";
import { company, process, solutions, industries, reasons } from "@/content/site";
import { categories, featuredProducts, products } from "@/content/products";
import { ProductGrid } from "@/components/ProductCard";
import { ProcessDiagram } from "@/components/ProcessDiagram";
import { useSiteUI } from "@/components/overlays";
import { ContactBlock } from "@/site/ContactBlock";
import { Icon, Ph } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";
import { useState } from "react";

const facts = [
  { k: "فرایند", v: "BWRO · SWRO", note: "آب لب‌شور و آب دریا" },
  { k: "پیش‌تصفیه", v: "MMF · ACF · SOF", note: "شنی، کربن، سختی‌گیر" },
  { k: "پس‌تصفیه", v: "UV · pH", note: "ضدعفونی و تنظیم" },
];

const delivery = ["آنالیز آب و نیازسنجی", "طراحی فرایند و انتخاب تجهیزات", "ساخت و تأمین", "نصب و راه‌اندازی", "پشتیبانی و نگهداری"];

export function TechnicalHome() {
  const { openInquiry } = useSiteUI();
  const [cat, setCat] = useState<string>("all");
  const list = (cat === "all" ? featuredProducts : products.filter((p) => p.category === cat)).slice(0, 6);
  return (
    <>
      <section className="t3-hero" aria-labelledby="t3-title">
        <div className="container t3-hero__grid">
          <div className="t3-hero__text">
            <span className="t3-code latin">SEC-00 / OVERVIEW</span>
            <h1 id="t3-title" className="t3-hero__title">
              مهندسی دقیق
              <br />
              برای هر لیتر آب
            </h1>
            <p className="lead">{company.intro}</p>
            <div className="row">
              <button className="btn btn--primary" onClick={() => openInquiry({ kind: "tech" })}>
                ارسال آنالیز آب
              </button>
              <NavLink to="/products" className="btn btn--outline">
                کاتالوگ تجهیزات <Icon name="arrow" size={16} className="arrow" />
              </NavLink>
            </div>
            <dl className="t3-facts">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd className="latin">{f.v}</dd>
                  <dd className="muted">{f.note}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="t3-hero__diagram">
            <figcaption className="t3-fig-head">
              <span className="latin">FIG. 01 — RO TREATMENT TRAIN</span>
              <span>دیاگرام فرایند</span>
            </figcaption>
            <ProcessDiagram />
          </figure>
        </div>
      </section>

      <section className="section t3-process" id="solutions" aria-labelledby="t3-proc-t">
        <div className="container">
          <div className="t3-sec-head">
            <span className="t3-code latin">SEC-01 / PROCESS</span>
            <h2 id="t3-proc-t" className="h-1">مراحل تصفیه</h2>
          </div>
          <ol className="t3-steps">
            {process.map((p, i) => (
              <li key={p.key}>
                <span className="t3-code latin">{`S${i + 1}`}</span>
                <h3 className="h-3">{p.title}</h3>
                <span className="latin muted" style={{ fontSize: "0.72rem" }}>{p.latin}</span>
                <p className="muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section t3-products" aria-labelledby="t3-prod-t">
        <div className="container">
          <div className="t3-sec-head t3-sec-head--split">
            <div>
              <span className="t3-code latin">SEC-02 / EQUIPMENT</span>
              <h2 id="t3-prod-t" className="h-1">تجهیزات</h2>
            </div>
            <div className="t3-tabs" role="group" aria-label="دسته‌بندی">
              <button aria-pressed={cat === "all"} onClick={() => setCat("all")}>منتخب</button>
              {categories.map((c) => (
                <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                  {c.short}
                </button>
              ))}
            </div>
          </div>
          <ProductGrid products={list} />
          <div style={{ marginTop: "var(--s-6)" }}>
            <NavLink to={cat === "all" ? "/products" : `/products?cat=${cat}`} className="link-arrow">
              مشاهده کامل کاتالوگ <Icon name="arrow" size={16} className="arrow" />
            </NavLink>
          </div>
        </div>
      </section>

      <section className="section t3-matrix" aria-labelledby="t3-sol-t">
        <div className="container">
          <div className="t3-sec-head">
            <span className="t3-code latin">SEC-03 / SOLUTIONS</span>
            <h2 id="t3-sol-t" className="h-1">راهکارها و کاربردها</h2>
          </div>
          <div className="t3-cells">
            {solutions.map((s) => (
              <div key={s.key} className="t3-cell">
                <h3 className="h-3">{s.title}</h3>
                <p className="muted">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="t3-ind" id="applications">
            <span className="t3-code latin">INDUSTRIES</span>
            <ul>
              {industries.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section t3-delivery" id="about" aria-labelledby="t3-del-t">
        <div className="container t3-delivery__grid">
          <div>
            <span className="t3-code latin">SEC-04 / ENGINEERING</span>
            <h2 id="t3-del-t" className="h-1">رویکرد مهندسی آبنوس</h2>
            <p className="lead" style={{ marginTop: "var(--s-4)" }}>
              {reasons[0].text}
            </p>
            <p className="muted" style={{ marginTop: "var(--s-4)", fontSize: "var(--fs-sm)" }}>
              <Ph>[گواهینامه‌ها، استانداردها و آمار پروژه‌ها — پس از تأیید شرکت]</Ph>
            </p>
          </div>
          <ol className="t3-timeline">
            {delivery.map((d, i) => (
              <li key={d}>
                <span className="num">{faDigits(String(i + 1).padStart(2, "0"))}</span>
                <span>{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ContactBlock title="مشخصات پروژه را بفرستید" />
    </>
  );
}
