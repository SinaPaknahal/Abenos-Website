
import { useSiteLanguage } from "@/lib/site-language";
import industrial from "@/assets/showcase/ro500.webp";
import antiscalant from "@/assets/showcase/antiscalant.webp";
import acid from "@/assets/showcase/acid.webp";
import alkaline from "@/assets/showcase/alkaline.webp";
import roc from "@/assets/showcase/roc.webp";
import housing from "@/assets/showcase/housing.webp";
import carbon from "@/assets/showcase/carbon.webp";
import domestic from "@/assets/showcase/home.webp";
import frp from "@/assets/showcase/frp.webp";
import softener from "@/assets/showcase/softener.webp";
import { useCatalogue } from "@/site/catalogue";
import { catalogueUrl } from "@/content/products";
import { NavLink } from "@/lib/nav";
import { Icon, SectionHead } from "./ui";

type Photo = string | { src: string };

// Photographs and product attribution are from the Abnoos Palayesh catalogue.
const chemistry = [
  { title: "آنتی‌اسکالانت آبنوس پالایش", model: "AS-105", photo: antiscalant, detail: "کاهش رسوب روی ممبران سیستم‌های اسمز معکوس." },
  { title: "شوینده اسیدی ممبران", model: "AC01 / ACO2", photo: acid, detail: "پاک‌سازی رسوبات معدنی در شست‌وشوی دوره‌ای." },
  { title: "شوینده قلیایی ممبران", model: "AL01 / ALO2", photo: alkaline, detail: "پاک‌سازی آلودگی‌های آلی در شست‌وشوی دوره‌ای." },
];

const equipment = [
  { title: "کنترلر ROC مدل ۲۳۱۵", photo: roc, note: "وارداتی · ابزار دقیق", href: "https://abnoos-p.com/product/دستگاه-roc-مدل-2315/" },
  { title: "هوزینگ و کارتریج", photo: housing, note: "قطعات پیش‌تصفیه", href: catalogueUrl("parts", "filtration") },
  { title: "کربن فعال جاکوبی", photo: carbon, note: "مواد مصرفی تصفیه آب", href: "https://abnoos-p.com/product/کربن-جاکوبی1000/" },
  { title: "دستگاه تصفیه آب خانگی", photo: domestic, note: "تصفیه آب خانگی", href: "https://abnoos-p.com/product-category/انواع-دستگاه-تصفیه-آب-خانگی/" },
  { title: "مخزن FRP", photo: frp, note: "مخزن فیلتر و سختی‌گیر", href: "https://abnoos-p.com/product-category/parts/انواع-مخزن-frp/" },
  { title: "دستگاه سختی‌گیر", photo: softener, note: "تجهیزات پیش‌تصفیه", href: catalogueUrl("parts", "softening") },
];

function ProductPhoto({ photo, alt = "" }: { photo: Photo; alt?: string }) {
  const { t } = useSiteLanguage();
  return <img src={typeof photo === "string" ? photo : photo.src} alt={t(alt)} loading="lazy" decoding="async" />;
}

export function ProductShowcase() {
  const { t } = useSiteLanguage();
  const products = useCatalogue();
  return (
    <section className="section t1-manufactured" id="manufactured-products" aria-labelledby="t1-manufactured-t">
      <div className="container">
        <SectionHead id="t1-manufactured-t" title={t("محصولات تولیدی آبنوس پالایش")} />

        <article className="t1-showcase-feature">
          <div className="t1-showcase-feature__copy">
            <span className="latin" dir="ltr">RO / Double RO</span>
            <h3 className="h-2">{t("دستگاه تصفیه و آب‌شیرین‌کن صنعتی")}</h3>
            <p className="muted">{t("طراحی و ساخت سیستم‌های اسمز معکوس بر اساس کیفیت آب ورودی، ظرفیت مورد نیاز و محل بهره‌برداری.")}</p>
            <NavLink to={catalogueUrl("ro")} className="btn btn--primary">{t("دستگاه‌های تصفیه آب صنعتی") + " "}<Icon name="arrow" size={16} className="arrow" />
            </NavLink>
          </div>
          <div className="t1-showcase-feature__photo">
            <ProductPhoto photo={industrial} alt={t("دستگاه اسمز معکوس صنعتی ساخته‌شده توسط آبنوس پالایش")} />
          </div>
        </article>

        <ul className="t1-showcase-chemistry" aria-label={t("مواد شیمیایی تولیدی آبنوس")}>
          {chemistry.map(({ title, model, photo, detail }) => (
            <li key={model}>
              <div className="t1-showcase-chemistry__photo"><ProductPhoto photo={photo} /></div>
              <div className="t1-showcase-chemistry__copy">
                <span className="latin" dir="ltr">{t(model)}</span>
                <h3 className="h-3">{t(title)}</h3>
                <p className="muted">{t(detail)}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="t1-showcase-equipment">
          <SectionHead
            id="t1-showcase-equipment-t"
            title={t("تجهیزات و قطعات تصفیه آب")}
            action={<NavLink to="/products" className="link-arrow">{t("مشاهده فروشگاه") + " "}<Icon name="arrow" size={16} className="arrow" /></NavLink>}
          />
          <ul className="t1-showcase-equipment__grid" aria-labelledby="t1-showcase-equipment-t">
            {equipment.map(({ title, photo, note, href }) => {
              const content = (
                <>
                  <div className="t1-showcase-equipment__photo"><ProductPhoto photo={photo} /></div>
                  <div className="t1-showcase-equipment__copy">
                    <span><span className="muted">{t(note)}</span><strong>{t(title)}</strong></span>
                    <Icon name="arrow" size={16} className="arrow" aria-hidden="true" />
                  </div>
                </>
              );
              const source = href.startsWith("https:") ? decodeURIComponent(href) : "";
              const matched = source ? products.find(({ sourceUrl }) => sourceUrl && decodeURIComponent(sourceUrl) === source) : undefined;
              const fallback = title.includes("ROC") ? "/products?cat=instruments"
                : title.includes("جاکوبی") ? catalogueUrl("chemicals", "jacobi")
                : title.includes("خانگی") ? catalogueUrl("homewater", "systems") : catalogueUrl("parts", "frp");
              return <li key={title}><NavLink to={matched ? "/products/" + encodeURIComponent(matched.slug) + "/" : href.startsWith("/") ? href : fallback}>{t(content)}</NavLink></li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
