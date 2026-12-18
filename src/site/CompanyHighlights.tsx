"use client";

import { clients, companyFaqs, honors } from "@/content/site";
import { useSiteLanguage } from "@/lib/site-language";
import { AutoDisplay } from "@/components/AutoDisplay";
import { AparatGallery } from "@/components/AparatGallery";
import { Icon, SectionHead } from "@/components/ui";

export function ProjectHighlights() {
  const { t } = useSiteLanguage();
  return (
    <>
      <AparatGallery />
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

    </>
  );
}

export function ContactFaq() {
  const { t, digits: faDigits } = useSiteLanguage();
  return (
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
  );
}
