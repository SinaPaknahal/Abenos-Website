"use client";

import { useSiteLanguage } from "@/lib/site-language";
import { company } from "@/content/site";
import { catalogueUrl } from "@/content/products";
import { useSiteUI } from "@/components/overlays";
import { Icon } from "@/components/ui";
import { NavLink } from "@/lib/nav";

export function ImmersiveHome() {
  const { t } = useSiteLanguage();
  const { openInquiry } = useSiteUI();
  return (
    <>
      <section className="palayesh" aria-labelledby="t1-title">
        <div className="palayesh-stage">
          <div className="palayesh-machine" role="img" aria-label={t("دستگاه تصفیه آب صنعتی")} />
          <div className="palayesh-copy">
            <h1 id="t1-title"><span>{t("آبنوس؛")}</span><span>{t("آبی با دقت مهندسی")}</span></h1>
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
              ["chemicals", "مواد شیمیایی تصفیه آب", "مواد مصرفی تصفیه آب"],
            ] as const).map(([category, title, caption]) => (
              <NavLink key={category} to={catalogueUrl(category)} className="palayesh-card" data-category={category}>
                <span><Icon name="chevron" size={16} /><strong>{t(title)}</strong><small>{t(caption)}</small></span>
              </NavLink>
            ))}
          </div>
        </div>
        <a className="palayesh-call" href={company.contact.phoneHref} aria-label={t("تماس با ما")}><Icon name="phone" size={30} /></a>
      </section>

    </>
  );
}
