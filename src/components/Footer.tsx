
import { useTaxonomy } from "@/site/taxonomy";
import { useStoreSettings } from "@/site/StoreSettingsProvider";
import { faDigits } from "@/lib/format";
import { useSiteLanguage } from "@/lib/site-language";
import { company, nav } from "@/content/site";

import { NavLink } from "@/lib/nav";
import { Logo } from "./ui";

export function Footer() {
  const categories = useTaxonomy();
  const { opens, closes } = useStoreSettings();
  const { t } = useSiteLanguage();
  return (
    <footer className="site-footer" id="footer">
      <div className="container">
        <div className="footer-grid">
          <div id="about" className="stack" style={{ maxWidth: 380 }}>
            <Logo />
            <p style={{ color: "var(--c-deep-muted)", fontSize: "var(--fs-sm)" }}>{t(company.intro)}</p>
          </div>
          <div>
            <h4>{t("صفحات")}</h4>
            <ul>
              <li><NavLink to="/#manufactured-products">{t("محصولات تولیدی")}</NavLink></li>
              <li><NavLink to="/#clients">{t("مشتریان ما")}</NavLink></li>
              {nav.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>{t(n.label)}</NavLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t("فروشگاه")}</h4>
            <ul>
              {categories.map((c) => (
                <li key={c.id}>
                  <NavLink to={`/products?cat=${c.id}`}>{t(c.name)}</NavLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t("دفتر مرکزی")}</h4>
            <address className="footer-contact">
              <ul>
                <li>{t(company.contact.address)}</li>
                <li><a href={company.contact.phoneHref} dir="ltr">{t(company.contact.phone)}</a></li>
                <li><a href={`mailto:${company.contact.email}`} dir="ltr">{t(company.contact.email)}</a></li>
                <li>{t("ساعات کاری") + " "}{faDigits(opens) + " تا " + faDigits(closes)}</li>
              </ul>
            </address>
          </div>
        </div>
        <div className="footer-base">
          <span>{t("© آبنوس پالایش. تمامی حقوق محفوظ است.")}</span>
        </div>
      </div>
    </footer>
  );
}
