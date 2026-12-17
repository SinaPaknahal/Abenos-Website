"use client";

import { useSiteLanguage } from "@/lib/site-language";
import { clients, company, companyFaqs, honors, process, solutions, industries } from "@/content/site";
import { useCatalogue } from "@/site/catalogue";
import { ProductCard } from "@/components/ProductCard";
import { ProductShowcase } from "@/components/ProductShowcase";
import { AutoDisplay } from "@/components/AutoDisplay";
import { AparatGallery } from "@/components/AparatGallery";
import { catalogueUrl } from "@/content/products";
import { useSiteUI } from "@/components/overlays";
import { ContactBlock } from "@/site/ContactBlock";
import { Icon, SectionHead } from "@/components/ui";
import { NavLink } from "@/lib/nav";

export function ImmersiveHome() {
  const featuredProducts = useCatalogue().filter((product) => product.featured);
  const { t, digits: faDigits } = useSiteLanguage();
  const { openInquiry } = useSiteUI();
  return (
    <>
      <section className="palayesh" aria-labelledby="t1-title">
        <div className="palayesh-stage">
          <div className="palayesh-machine" role="img" aria-label={t("دستگاه تصفیه آب صنعتی")} />
          <div className="palayesh-copy">
            <h1 id="t1-title"><span>{t("آبنوس؛")}</span>{t("آبی با دقت مهندسی")}</h1>
            <p>{t("تخصص ما، افزایش کیفیت اولین نیاز بشر می‌باشد.")}</p>
            <div className="palayesh-actions">
              <button onClick={() => openInquiry({ kind: "consult" })}><Icon name="arrow" />{t("دریافت مشاوره")}</button>
              <NavLink to="/products"><Icon name="eye" />{t("مشاهده محصولات")}</NavLink>
            </div>
          </div>
        </div>
        <div className="palayesh-products">
          <h2>{t("محصولات ما")}</h2>
          <p>{t("راهکارهای جامع تصفیه و شیرین‌سازی آب")}</p>
          <div className="palayesh-cards">
            {([
              ["ro", "دستگاه‌های RO", "با بالاترین راندمان"],
              ["parts", "سیستم‌های پیش‌تصفیه", "برای کیفیت بهتر"],
              ["membranes", "ممبران و قطعات", "با ضمانت اصالت کالا"],
            ] as const).map(([category, title, caption]) => (
              <NavLink key={category} to={catalogueUrl(category)} className="palayesh-card" data-category={category}>
                <span><Icon name="chevron" size={16} /><strong>{t(title)}</strong><small>{t(caption)}</small></span>
              </NavLink>
            ))}
          </div>
        </div>
        <a className="palayesh-call" href={company.contact.phoneHref} aria-label={t("تماس با ما")}><Icon name="phone" size={30} /></a>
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
                  <li key={image}>
                    <a className="t1-honors__frame" href={image} target="_blank" rel="noopener noreferrer">
                      <img src={image} alt={t(title)} loading="lazy" decoding="async" />
                    </a>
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
