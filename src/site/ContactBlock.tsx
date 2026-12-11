"use client";

import { useStoreSettings } from "@/site/StoreSettingsProvider";
import { useSiteLanguage } from "@/lib/site-language";
import { company } from "@/content/site";
import { useSiteUI } from "@/components/overlays";
import { Icon } from "@/components/ui";

export function ContactBlock({ title = "درباره پروژه خود با ما گفتگو کنید", tone = "deep" }: { title?: string; tone?: "deep" | "plain" }) {
  const { opens, closes } = useStoreSettings();
  const { t, digits: faDigits } = useSiteLanguage();
  const { openInquiry } = useSiteUI();
  const c = company.contact;
  return (
    <section className={`section contact contact--${tone} ${tone === "deep" ? "on-deep" : ""}`} id="contact" aria-labelledby="contact-t">
      <div className="container contact__grid">
        <div className="stack" style={{ gap: "var(--s-4)" }}>
          <span className="eyebrow">{t("تماس و مشاوره") + " "}<span className="latin">Contact</span>
          </span>
          <h2 id="contact-t" className="h-1">{t(title)}</h2>
          <p className="contact__lead">{t("آنالیز آب، ظرفیت مورد نیاز و نوع مصرف را بفرستید تا کارشناسان آبنوس پیکربندی مناسب را پیشنهاد کنند.")}</p>
          <div className="row">
            <button className="btn btn--accent" onClick={() => openInquiry({ kind: "consult" })}>{t("درخواست مشاوره")}</button>
            <button className="btn btn--outline" onClick={() => openInquiry({ kind: "quote" })}>{t("استعلام قیمت")}</button>
          </div>
        </div>
        <ul className="contact__list">
          <li><Icon name="phone" /><span><small>{t("تلفن")}</small><a href={c.phoneHref} dir="ltr">{t(c.phone)}</a></span></li>
          <li><Icon name="mail" /><span><small>{t("ایمیل")}</small><a href={`mailto:${c.email}`} dir="ltr">{t(c.email)}</a></span></li>
          <li><Icon name="pin" /><span><small>{t("نشانی")}</small><a href={c.directionsUrl} target="_blank" rel="noopener noreferrer">{t(c.address)} <span aria-hidden="true">↗</span></a></span></li>
          <li><Icon name="clock" /><span><small>{t("ساعات کاری")}</small>{faDigits(opens) + " تا " + faDigits(closes)}</span></li>
        </ul>
      </div>
    </section>
  );
}
