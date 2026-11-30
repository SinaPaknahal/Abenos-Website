"use client";
import { company, process, solutions, industries, reasons } from "@/content/site";
import { featuredProducts } from "@/content/products";
import { ProductCard } from "@/components/ProductCard";
import { RoHero3D } from "@/components/RoHero3D";
import { useSiteUI } from "@/components/overlays";
import { ContactBlock } from "@/site/ContactBlock";
import { Icon, Ph, SectionHead } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";

export function ImmersiveHome() {
  const { openInquiry } = useSiteUI();
  return (
    <>
      <section className="t1-hero on-deep" aria-labelledby="t1-title">
        <div className="container t1-hero__grid">
          <div className="t1-hero__content">
            <span className="eyebrow t1-hero__eyebrow">
              <span className="t1-pulse" aria-hidden="true" />
              اسمز معکوس صنعتی
              <span className="latin">Reverse Osmosis</span>
            </span>
            <h1 id="t1-title" className="t1-hero__title">
              <span>آب خالص،</span>
              <span>با دقت مهندسی.</span>
            </h1>
            <p className="t1-hero__lead">{company.intro}</p>
            <div className="t1-hero__ctas">
              <button className="btn btn--accent" onClick={() => openInquiry({ kind: "consult" })}>
                درخواست مشاوره فنی
              </button>
              <NavLink to="/products" className="btn btn--outline">
                مشاهده محصولات <Icon name="arrow" size={16} className="arrow" />
              </NavLink>
            </div>
          </div>
          <div className="t1-hero__stage">
            <RoHero3D />
          </div>
        </div>
        <div className="container">
          <ol className="t1-hero__train" aria-label="مراحل تصفیه">
            {process.map((p, i) => (
              <li key={p.key} className="t1-train__step" style={{ ["--i" as string]: i }}>
                <span className="num">{faDigits(i + 1)}</span>
                <span>{p.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section t1-flow" id="solutions" aria-labelledby="t1-flow-t">
        <div className="container">
          <SectionHead
            id="t1-flow-t"
            eyebrow={<>مسیر آب <span className="latin">Treatment train</span></>}
            title="از آب خام تا آب تولیدی، در پنج مرحله"
            lead="هر سیستم RO زنجیره‌ای از تجهیزات است. کیفیت نهایی آب به هماهنگی همه این مراحل بستگی دارد."
          />
          <ol className="t1-steps">
            {process.map((p, i) => (
              <li key={p.key} className="t1-step reveal">
                <span className="t1-step__n num">{faDigits(String(i + 1).padStart(2, "0"))}</span>
                <h3 className="h-3">{p.title}</h3>
                <span className="latin t1-step__latin">{p.latin}</span>
                <p className="muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section t1-products" aria-labelledby="t1-prod-t">
        <div className="container">
          <SectionHead
            id="t1-prod-t"
            eyebrow={<>محصولات منتخب <span className="latin">Featured equipment</span></>}
            title="تجهیزات اصلی"
            action={
              <NavLink to="/products" className="link-arrow">
                همه محصولات <Icon name="arrow" size={16} className="arrow" />
              </NavLink>
            }
          />
          <div className="store st-rail">
            {featuredProducts.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section t1-solutions" aria-labelledby="t1-sol-t">
        <div className="container t1-split">
          <SectionHead
            id="t1-sol-t"
            eyebrow={<>راهکارها <span className="latin">Solutions</span></>}
            title="راهکار متناسب با منبع آب و نوع مصرف"
          />
          <ul className="t1-list">
            {solutions.map((s) => (
              <li key={s.key}>
                <button onClick={() => openInquiry({ kind: "consult" })} className="t1-list__item">
                  <span>
                    <strong>{s.title}</strong>
                    <span className="muted">{s.text}</span>
                  </span>
                  <Icon name="arrow" className="arrow" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section t1-industries on-deep" id="applications" aria-labelledby="t1-ind-t">
        <div className="container">
          <SectionHead
            id="t1-ind-t"
            eyebrow={<>کاربردها <span className="latin">Industries</span></>}
            title="صنایعی که به آب با کیفیت پایدار نیاز دارند"
          />
          <ul className="t1-ind">
            {industries.map((i) => (
              <li key={i}>
                <Icon name="drop" size={16} /> {i}
              </li>
            ))}
          </ul>
          <div className="t1-projects">
            <span className="eyebrow">پروژه‌ها</span>
            <p>
              <Ph>[فهرست پروژه‌های اجراشده آبنوس — پس از دریافت اطلاعات تأییدشده درج می‌شود]</Ph>
            </p>
          </div>
        </div>
      </section>

      <section className="section t1-about" id="about" aria-labelledby="t1-about-t">
        <div className="container t1-split">
          <SectionHead id="t1-about-t" eyebrow={<>درباره آبنوس <span className="latin">About</span></>} title={company.tagline} lead={company.intro} />
          <div className="t1-reasons">
            {reasons.map((r) => (
              <div key={r.title} className="t1-reason">
                <h3 className="h-3">{r.title}</h3>
                <p className="muted">{r.text}</p>
              </div>
            ))}
            <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
              <Ph>{"[گواهینامه‌ها، استانداردها و سابقه شرکت — پس از تأیید درج شود]"}</Ph>
            </p>
          </div>
        </div>
      </section>

      <ContactBlock />
    </>
  );
}
