"use client";
import { templates } from "@/design/templates";
import { palettes } from "@/design/palettes";
import { useStudio } from "@/lib/studio";
import { useNav } from "@/lib/nav";
import { useSiteUI } from "@/components/overlays";
import { PaletteCard, CornerPicker } from "@/components/Studio";
import { RoSkidSvg } from "@/components/RoSkidSvg";
import { Icon } from "@/components/ui";

export function TemplateThumb({ id }: { id: string }) {
  return (
    <div className={`thumb thumb--${id}`} aria-hidden="true">
      {id === "immersive" && (
        <>
          <div className="thumb__nav" />
          <div className="thumb__text"><i /><i /><i className="s" /></div>
          <RoSkidSvg className="thumb__skid" />
        </>
      )}
      {id === "minimal" && (
        <>
          <div className="thumb__nav c" />
          <div className="thumb__text"><i /><i className="s" /></div>
          <div className="thumb__img" />
        </>
      )}
      {id === "technical" && (
        <>
          <div className="thumb__nav" />
          <div className="thumb__grid" />
          <div className="thumb__text"><b>RO</b><i /><i className="s" /></div>
          <div className="thumb__pid"><span /><span /><span /><span /></div>
        </>
      )}
      {id === "editorial" && (
        <>
          <div className="thumb__glyph">آب</div>
          <div className="thumb__img" />
          <div className="thumb__text"><i /><i className="s" /></div>
        </>
      )}
    </div>
  );
}

const compare: { label: string; values: Record<string, string> }[] = [
  { label: "بخش آغازین", values: { immersive: "مدل سه‌بعدی تعاملی RO", minimal: "تیتر آرام و تصویر بزرگ محصول", technical: "دیاگرام فرایند و برگه مشخصات", editorial: "تیتر بسیار درشت و روایت" } },
  { label: "تایپوگرافی", values: { immersive: "وزیرمتن سنگین", minimal: "وزیرمتن سبک و باریک", technical: "وزیرمتن + قلم تک‌فاصله", editorial: "لاله‌زار برای تیترها" } },
  { label: "ارائه محصول", values: { immersive: "کاشی‌های تیره", minimal: "ردیف‌های خلوت", technical: "کارت مشخصات فنی", editorial: "صفحه‌آرایی مجله‌ای" } },
  { label: "مناسب برای", values: { immersive: "نمایشگاه و معرفی برند", minimal: "مخاطبان مدیریتی", technical: "مهندسان و خریداران فنی", editorial: "داستان برند و بازاریابی" } },
];

export function TemplatesView() {
  const s = useStudio();
  const nav = useNav();
  const { toast } = useSiteUI();
  const chosen = templates.find((t) => t.id === s.chosen);

  return (
    <div className="gallery">
      <section className="container gallery__head">
        <span className="eyebrow">
          انتخاب طرح <span className="latin">Design directions</span>
        </span>
        <h1 className="h-1">چهار مسیر طراحی برای وب‌سایت آبنوس</h1>
        <p className="lead">
          هر طرح را پیش‌نمایش کنید، با پالت‌های رنگی ترکیب کنید و یکی را به‌عنوان پایه نسخه نهایی انتخاب کنید. همه طرح‌ها
          از یک سیستم طراحی و یک محتوای مشترک استفاده می‌کنند.
        </p>
        <div className="gallery__status" role="status">
          {chosen ? (
            <>
              <Icon name="check" /> طرح انتخاب‌شده: <strong>{chosen.index} — {chosen.name}</strong>
            </>
          ) : (
            <>هنوز طرحی انتخاب نشده است.</>
          )}
        </div>
      </section>

      <section className="container gallery__grid" aria-label="طرح‌ها">
        {templates.map((t) => {
          const isActive = s.template === t.id;
          const isChosen = s.chosen === t.id;
          return (
            <article key={t.id} className="tcard" data-active={isActive || undefined}>
              <button className="tcard__preview" onClick={() => (s.setTemplate(t.id), nav.push("/"))} aria-label={`پیش‌نمایش طرح ${t.name}`}>
                <TemplateThumb id={t.id} />
              </button>
              <div className="tcard__body">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span className="tcard__idx num">{t.index}</span>
                  <span className="latin tcard__latin">{t.latin}</span>
                </div>
                <h2 className="h-3">
                  {t.name} {isChosen && <span className="badge">انتخاب شما</span>}
                </h2>
                <p className="muted">{t.summary}</p>
                <ul className="tcard__traits">
                  {t.traits.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <div className="row">
                  <button className="btn btn--primary btn--sm" onClick={() => (s.setTemplate(t.id), nav.push("/"))}>
                    پیش‌نمایش صفحه اصلی
                  </button>
                  <button
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      s.choose(isChosen ? null : t.id);
                      if (!isChosen) s.setTemplate(t.id);
                      toast(isChosen ? "انتخاب لغو شد" : `«${t.name}» به‌عنوان طرح نهایی انتخاب شد`);
                    }}
                  >
                    {isChosen ? "لغو انتخاب" : "انتخاب این طرح"}
                  </button>
                  <button className="btn btn--ghost btn--sm" onClick={() => s.setPalette(t.defaultPalette)}>
                    پالت پیشنهادی
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="container gallery__compare" aria-labelledby="cmp">
        <h2 id="cmp" className="h-2">مقایسه</h2>
        <div className="table-scroll">
          <table className="cmp-table">
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">ویژگی</span></th>
                {templates.map((t) => (
                  <th key={t.id} scope="col" data-active={s.template === t.id || undefined}>
                    <span className="num">{t.index}</span> {t.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  {templates.map((t) => (
                    <td key={t.id} data-active={s.template === t.id || undefined}>{r.values[t.id]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="container gallery__palettes" aria-labelledby="pals">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 id="pals" className="h-2">پالت‌های رنگی</h2>
          <div className="row">
            <span className="muted" style={{ fontSize: "var(--fs-sm)" }}>گوشه‌ها</span>
            <CornerPicker />
          </div>
        </div>
        <p className="lead">هر پالت با هر چهار طرح کار می‌کند. رنگ‌ها از یک منبع مرکزی (توکن‌ها) خوانده می‌شوند.</p>
        <div className="pal-grid pal-grid--lg">
          {palettes.map((p) => (
            <PaletteCard key={p.id} p={p} active={s.palette === p.id} onSelect={() => s.setPalette(p.id)} />
          ))}
        </div>
      </section>
    </div>
  );
}
