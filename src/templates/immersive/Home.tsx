"use client";

import { useSiteLanguage } from "@/lib/site-language";
import { clients, company, companyFaqs, honors, process, solutions, industries } from "@/content/site";
import { useCatalogue } from "@/site/catalogue";
import { ProductCard } from "@/components/ProductCard";
import { ProductShowcase } from "@/components/ProductShowcase";
import { AutoDisplay } from "@/components/AutoDisplay";
import { AparatGallery } from "@/components/AparatGallery";
import { RoHero3D } from "@/components/RoHero3D";
import { useSiteUI } from "@/components/overlays";
import { ContactBlock } from "@/site/ContactBlock";
import { Icon, SectionHead } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";

export function ImmersiveHome() {
  const featuredProducts = useCatalogue().filter((product) => product.featured);
  const { t } = useSiteLanguage();
  const { openInquiry } = useSiteUI();
  return (
    <>
      <section className="t1-hero on-deep" aria-labelledby="t1-title">
        <div className="container t1-hero__grid">
          <div className="t1-hero__content">
            <span className="eyebrow t1-hero__eyebrow">
              <span className="t1-pulse" aria-hidden="true" />{t("اسمز معکوس صنعتی")}<span className="latin">Reverse Osmosis</span>
            </span>
            <h1 id="t1-title" className="t1-hero__title">
              <span>{t("آب خالص،")}</span>
              <span>{t("با دقت مهندسی.")}</span>
            </h1>
            <p className="t1-hero__lead">{t(company.intro)}</p>
            <div className="t1-hero__ctas">
              <button className="btn btn--accent" onClick={() => openInquiry({ kind: "consult" })}>{t("درخواست مشاوره فنی")}</button>
              <NavLink to="/products" className="btn btn--outline">{t("مشاهده محصولات") + " "}<Icon name="arrow" size={16} className="arrow" />
              </NavLink>
            </div>
          </div>
          <div className="t1-hero__stage">
            <RoHero3D />
          </div>
        </div>
        <div className="container">
          <ol className="t1-hero__train" aria-label={t("مراحل تصفیه")}>
            {process.map((p, i) => (
              <li key={p.key} className="t1-train__step">
                <span className="num">{faDigits(i + 1)}</span>
                <span>{t(p.title)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <AparatGallery />

      <section className="section t1-flow" id="solutions" aria-labelledby="t1-flow-t">
        <div className="container">
          <SectionHead
            id="t1-flow-t"
            eyebrow={<>{t("مسیر آب") + " "}<span className="latin">Treatment train</span></>}
            title={t("از آب خام تا آب تولیدی، در پنج مرحله")}
            lead={t("هر سیستم RO زنجیره‌ای از تجهیزات است. کیفیت نهایی آب به هماهنگی همه این مراحل بستگی دارد.")}
          />
          <ol className="t1-steps">
            {process.map((p, i) => (
              <li key={p.key} className="t1-step reveal">
                <span className="t1-step__n num">{faDigits(String(i + 1).padStart(2, "0"))}</span>
                <h3 className="h-3">{t(p.title)}</h3>
                <span className="latin t1-step__latin">{t(p.latin)}</span>
                <p className="muted">{t(p.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ProductShowcase />

      <section className="section t1-products" aria-labelledby="t1-prod-t">
        <div className="container">
          <SectionHead
            id="t1-prod-t"
            title={t("پیشنهادهای فروشگاه")}
            action={
              <NavLink to="/products" className="link-arrow">{t("همه محصولات") + " "}<Icon name="arrow" size={16} className="arrow" />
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

      <section className="section t1-solutions" id="water-solutions" aria-labelledby="t1-sol-t">
        <div className="container">
          <div className="t1-split">
            <SectionHead
              id="t1-sol-t"
              eyebrow={<>{t("راهکارها") + " "}<span className="latin">Solutions</span></>}
              title={t("راهکار متناسب با منبع آب و نوع مصرف")}
            />
            <ul className="t1-list">
              {solutions.map((s) => (
                <li key={s.key} className="t1-list__item">
                  <h3 className="h-3">{t(s.title)}</h3>
                  <p className="muted">{t(s.text)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section t1-industries on-deep" id="applications" aria-labelledby="t1-ind-t">
        <div className="container">
          <SectionHead
            id="t1-ind-t"
            eyebrow={<>{t("کاربردها") + " "}<span className="latin">Industries</span></>}
            title={t("صنایعی که به آب با کیفیت پایدار نیاز دارند")}
          />
          <ul className="t1-ind">
            {industries.map((i) => (
              <li key={i}>
                <Icon name="drop" size={16} /> {t(i)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section t1-clients" id="clients" aria-labelledby="t1-clients-t">
        <div className="container">
          <SectionHead id="t1-clients-t" title={t("مشتریان ما")} lead={t("منتخبی از مجموعه‌هایی که آبنوس پالایش برای آن‌ها پروژه اجرا کرده است.")} />
          <AutoDisplay count={clients.length} label={t("نمایش مشتریان")}>
            {(index) => (
              <ul className="t1-clients__list">
                {Array.from({ length: Math.min(4, clients.length) }, (_, offset) => clients[(index + offset) % clients.length]).map(({ name, logo, hasDecorativeRing }) => (
                  <li key={name}>
                    <div className="t1-client-logo" aria-hidden="true">
                      {logo
                        ? <img src={typeof logo === "string" ? logo : logo.src} data-trim-ring={hasDecorativeRing || undefined} alt="" width={80} height={80} loading="lazy" decoding="async" />
                        : null}
                    </div>
                    <span>{t(name)}</span>
                  </li>
                ))}
              </ul>
            )}
          </AutoDisplay>
        </div>
      </section>

      <section className="section" id="honors" aria-labelledby="t1-honors-t">
        <div className="container">
          <SectionHead id="t1-honors-t" title={t("افتخارات")} />
          <AutoDisplay count={honors.length} label={t("نمایش افتخارات")}>
            {(index) => (
              <ul className="t1-honors">
                {Array.from({ length: Math.min(4, honors.length) }, (_, offset) => honors[(index + offset) % honors.length]).map(({ title, image }) => (
                  <li key={title}>
                    <div className="t1-honors__frame">
                      {image ? <img src={image} alt={t(title)} loading="lazy" decoding="async" /> : <Icon name="doc" size={24} />}
                    </div>
                    <h3 className="h-3">{t(title)}</h3>
                  </li>
                ))}
              </ul>
            )}
          </AutoDisplay>
        </div>
      </section>

      <section className="section t1-faq" id="faq" aria-labelledby="t1-faq-title">
        <div className="container t1-faq__container">
          <SectionHead title={t("سوالات متداول")} id="t1-faq-title" />
          <div className="t1-faq__list">
            {companyFaqs.map(({ question, answer }, index) => (
              <details key={question} name="solution-faq" open={index === 0}>
                <summary>
                  <span className="t1-faq__question"><span className="num" aria-hidden="true">{faDigits(String(index + 1).padStart(2, "0"))}</span>{t(question)}</span>
                  <span className="t1-faq__toggle">
                    <Icon name="plus" size={16} />
                    <Icon name="minus" size={16} />
                  </span>
                </summary>
                <p className="muted">{t(answer)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ContactBlock />
    </>
  );
}
