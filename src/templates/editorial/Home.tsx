"use client";
import { company, process, solutions, industries } from "@/content/site";
import { products, getProduct } from "@/content/products";
import { useSiteUI } from "@/components/overlays";
import { ContactBlock } from "@/site/ContactBlock";
import { Icon, ImagePh, Ph } from "@/components/ui";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";

const chapter = (n: number) => ["", "یکم", "دوم", "سوم", "چهارم", "پنجم"][n];

export function EditorialHome() {
  const { openInquiry } = useSiteUI();
  const hero = getProduct("industrial-ro")!;
  const spreads = ["seawater-ro", "softener", "cartridge-housing"].map((s) => getProduct(s)!);
  return (
    <>
      <section className="t4-hero" aria-labelledby="t4-title">
        <div className="container t4-hero__grid">
          <h1 id="t4-title" className="t4-hero__glyph" aria-label="آب؛ از منبع تا مصرف">
            <span aria-hidden="true">آب</span>
          </h1>
          <div className="t4-hero__copy">
            <span className="t4-kicker">فصل {chapter(1)} · منبع</span>
            <p className="t4-hero__line">از منبع تا مصرف، هر قطره روایتی مهندسی دارد.</p>
            <p className="muted">{company.intro}</p>
            <div className="row">
              <button className="btn btn--primary" onClick={() => openInquiry({ kind: "consult" })}>
                روایت پروژه خود را شروع کنید
              </button>
              <NavLink to="/products" className="link-arrow">
                محصولات <Icon name="arrow" size={16} className="arrow" />
              </NavLink>
            </div>
          </div>
          <figure className="t4-hero__img">
            <ImagePh ratio="3 / 4" label="تصویر روایی: منبع آب / تأسیسات" />
          </figure>
        </div>
      </section>

      <section className="section t4-chapter" id="about" aria-labelledby="t4-c2">
        <div className="container t4-chapter__grid">
          <div className="t4-chapter__label">
            <span className="t4-kicker">فصل {chapter(2)}</span>
            <h2 id="t4-c2" className="t4-display">پالایش</h2>
          </div>
          <div className="t4-chapter__body">
            <p className="t4-dropcap">
              آب هر منطقه امضای خودش را دارد: املاح، سختی، کدورت. پیش از هر تصمیم، آبنوس این امضا را می‌خواند و زنجیره
              تصفیه را بر اساس آن می‌چیند.
            </p>
            <ol className="t4-journey">
              {process.map((p, i) => (
                <li key={p.key}>
                  <span className="t4-journey__n num">{faDigits(i + 1)}</span>
                  <div>
                    <h3>{p.title}</h3>
                    <p className="muted">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="t4-feature on-deep" aria-labelledby="t4-c3">
        <div className="container t4-feature__grid">
          <div className="t4-feature__text">
            <span className="t4-kicker">فصل {chapter(3)} · قلب سیستم</span>
            <h2 id="t4-c3" className="t4-display">{hero.name}</h2>
            <p className="t4-pull">{hero.summary}</p>
            <div className="row">
              <NavLink to={`/products/${hero.slug}`} className="btn btn--accent">
                جزئیات محصول
              </NavLink>
              <button className="btn btn--outline" onClick={() => openInquiry({ product: hero.slug, kind: "tech" })}>
                درخواست اطلاعات فنی
              </button>
            </div>
          </div>
          <ImagePh ratio="4 / 3" label="تصویر محصول" hint={hero.latin} />
        </div>
      </section>

      <section className="section t4-spreads" aria-label="محصولات">
        <div className="container">
          {spreads.map((p, i) => (
            <article key={p.slug} className={`t4-spread ${i % 2 ? "is-flip" : ""}`}>
              <NavLink to={`/products/${p.slug}`} className="t4-spread__media" tabIndex={-1} aria-hidden="true">
                <ImagePh ratio={i === 1 ? "1 / 1" : "4 / 5"} hint={p.latin} />
              </NavLink>
              <div className="t4-spread__text">
                <span className="t4-kicker latin">{p.latin}</span>
                <h3 className="t4-spread__name">
                  <NavLink to={`/products/${p.slug}`}>{p.name}</NavLink>
                </h3>
                <p>{p.summary}</p>
                <div className="row">
                  <NavLink to={`/products/${p.slug}`} className="link-arrow">
                    ادامه مطلب <Icon name="arrow" size={16} className="arrow" />
                  </NavLink>
                  <button className="btn btn--ghost btn--sm" onClick={() => openInquiry({ product: p.slug, kind: "tech" })}>
                    اطلاعات فنی
                  </button>
                </div>
              </div>
            </article>
          ))}

          <div className="t4-index">
            <h3 className="t4-kicker">فهرست کامل محصولات</h3>
            <ol>
              {products.map((p, i) => (
                <li key={p.slug}>
                  <NavLink to={`/products/${p.slug}`}>
                    <span className="num">{faDigits(String(i + 1).padStart(2, "0"))}</span>
                    <span>{p.name}</span>
                    <span className="latin muted">{p.latin}</span>
                  </NavLink>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section t4-chapter t4-uses" id="applications" aria-labelledby="t4-c4">
        <div className="container t4-chapter__grid">
          <div className="t4-chapter__label">
            <span className="t4-kicker">فصل {chapter(4)}</span>
            <h2 id="t4-c4" className="t4-display">مصرف</h2>
          </div>
          <div className="t4-chapter__body">
            <ul className="t4-uses__list" id="solutions">
              {solutions.map((s) => (
                <li key={s.key}>
                  <h3>{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </li>
              ))}
            </ul>
            <p className="t4-industries">{industries.join("، ")}.</p>
            <p className="muted"><Ph>[داستان پروژه‌های شاخص آبنوس — پس از دریافت اطلاعات تأییدشده]</Ph></p>
          </div>
        </div>
      </section>

      <ContactBlock title={`فصل ${chapter(5)}: گفتگو`} />
    </>
  );
}
