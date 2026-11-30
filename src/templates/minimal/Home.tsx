"use client";
import { company, solutions, reasons, industries } from "@/content/site";
import { categories, featuredProducts, productsIn } from "@/content/products";
import { useSiteUI } from "@/components/overlays";
import { ContactBlock } from "@/site/ContactBlock";
import { Icon, ImagePh, Ph } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";

export function MinimalHome() {
  const { openInquiry } = useSiteUI();
  const rows = featuredProducts.slice(0, 3);
  return (
    <>
      <section className="t2-hero" aria-labelledby="t2-title">
        <div className="container">
          <div className="t2-hero__text">
            <span className="eyebrow">{company.tagline}</span>
            <h1 id="t2-title" className="t2-hero__title">
              آب، در خالص‌ترین
              <br />
              شکل خود.
            </h1>
            <div className="t2-hero__aside">
              <p className="muted">{company.intro}</p>
              <div className="row">
                <NavLink to="/products" className="btn btn--primary">
                  مشاهده محصولات
                </NavLink>
                <button className="btn btn--ghost" onClick={() => openInquiry({ kind: "consult" })}>
                  درخواست مشاوره <Icon name="arrow" size={16} className="arrow" />
                </button>
              </div>
            </div>
          </div>
          <figure className="t2-hero__figure">
            <ImagePh ratio="21 / 9" label="تصویر شاخص: دستگاه آب‌شیرین‌کن صنعتی" hint="Industrial RO System" />
            <figcaption className="t2-caption">
              <span>دستگاه آب‌شیرین‌کن صنعتی</span>
              <NavLink to="/products/industrial-ro" className="link-arrow">
                جزئیات <Icon name="arrow" size={16} className="arrow" />
              </NavLink>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section t2-statement" id="about" aria-label="درباره آبنوس">
        <div className="container">
          <p className="t2-statement__text">
            ما به هر پروژه از نقطه شروع آن نگاه می‌کنیم: <strong>آب ورودی</strong>. طراحی سیستم از آنالیز همین آب آغاز
            می‌شود و تا راه‌اندازی و نگهداری ادامه دارد.
          </p>
          <div className="t2-reasons">
            {reasons.map((r) => (
              <div key={r.title}>
                <h3>{r.title}</h3>
                <p className="muted">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section t2-products" aria-labelledby="t2-prod-t">
        <div className="container">
          <header className="t2-head">
            <h2 id="t2-prod-t" className="h-2">محصولات</h2>
            <NavLink to="/products" className="link-arrow">
              همه محصولات <Icon name="arrow" size={16} className="arrow" />
            </NavLink>
          </header>
          <div className="t2-rows">
            {rows.map((p) => (
              <article key={p.slug} className="t2-row">
                <NavLink to={`/products/${p.slug}`} className="t2-row__media" tabIndex={-1} aria-hidden="true">
                  <ImagePh ratio="4 / 3" hint={p.latin} />
                </NavLink>
                <div className="t2-row__text">
                  <span className="eyebrow">{categories.find((c) => c.id === p.category)!.name}</span>
                  <h3 className="h-1">
                    <NavLink to={`/products/${p.slug}`}>{p.name}</NavLink>
                  </h3>
                  <p className="muted">{p.summary}</p>
                  <div className="row">
                    <NavLink to={`/products/${p.slug}`} className="btn btn--outline btn--sm">
                      جزئیات محصول
                    </NavLink>
                    <button className="btn btn--ghost btn--sm" onClick={() => openInquiry({ product: p.slug, kind: "tech" })}>
                      درخواست اطلاعات فنی
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <ul className="t2-cats">
            {categories.map((c) => (
              <li key={c.id}>
                <NavLink to={`/products?cat=${c.id}`}>
                  <span>{c.name}</span>
                  <span className="num muted">{faDigits(productsIn(c.id).length)}</span>
                  <Icon name="arrow" size={16} className="arrow" />
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section t2-solutions" id="solutions" aria-labelledby="t2-sol-t">
        <div className="container">
          <header className="t2-head">
            <h2 id="t2-sol-t" className="h-2">راهکارها</h2>
          </header>
          <div className="t2-cols">
            {solutions.map((s) => (
              <div key={s.key}>
                <h3>{s.title}</h3>
                <p className="muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section t2-apps" id="applications" aria-labelledby="t2-app-t">
        <div className="container">
          <header className="t2-head">
            <h2 id="t2-app-t" className="h-2">کاربردها و پروژه‌ها</h2>
          </header>
          <p className="t2-inline-list">
            {industries.map((i, n) => (
              <span key={i}>
                {i}
                {n < industries.length - 1 && <span aria-hidden="true"> · </span>}
              </span>
            ))}
          </p>
          <p className="muted" style={{ marginTop: "var(--s-5)" }}>
            <Ph>[نمونه پروژه‌های اجراشده — پس از دریافت اطلاعات تأییدشده]</Ph>
          </p>
        </div>
      </section>

      <ContactBlock tone="plain" title="گفتگو درباره پروژه شما" />
    </>
  );
}
