"use client";

import { company, process } from "@/content/site";
import { useSiteLanguage } from "@/lib/site-language";
import { NavLink } from "@/lib/nav";

const articles = [
  {
    title: "آنالیز آب ورودی",
    intro: process[0].text,
    body: "برای شروع طراحی، نمونه‌ای از آب در شرایط معمول بهره‌برداری تهیه کنید. محل نمونه‌برداری، تغییرات فصلی منبع و مصرف روزانه را همراه نتایج آزمایش ثبت کنید.",
  },
  {
    title: "پیش‌تصفیه برای اسمز معکوس",
    intro: process[1].text,
    body: "تجهیزات پیش‌تصفیه بر اساس کیفیت آب ورودی انتخاب می‌شوند. کدورت و ذرات معلق، سختی و مواد باقی‌مانده از ضدعفونی هرکدام روی انتخاب تجهیزات و نگهداری ممبران اثر دارند.",
  },
  {
    title: "اسمز معکوس صنعتی",
    intro: process[3].text,
    body: "برای مقایسه دستگاه‌ها، دبی آب تولیدی، کیفیت مورد نیاز و حجم پساب را با شرایط واقعی آب ورودی بررسی کنید. ظرفیت اسمی به‌تنهایی معیار کافی برای انتخاب دستگاه نیست.",
  },
];

export function AboutView() {
  const { t } = useSiteLanguage();
  return <section className="container section company-page" aria-labelledby="about-title">
    <header className="company-page__intro">
      <p className="eyebrow">{t(company.tagline)}</p>
      <h1 className="h-1" id="about-title">{t("درباره ما")}</h1>
      <p className="lead">{t(company.intro)}</p>
      <NavLink className="btn btn--accent" to="/projects">{t("پروژه‌ها")}</NavLink>
    </header>
    <h2 className="h-2">{t("مراحل تصفیه آب")}</h2>
    <ol className="projects-grid">
      {process.map(({ key, title, text }) => <li key={key}><h3 className="h-3">{t(title)}</h3><p className="muted">{t(text)}</p></li>)}
    </ol>
  </section>;
}

export function JournalView() {
  const { t } = useSiteLanguage();
  return <section className="container section company-page" aria-labelledby="journal-title">
    <header className="company-page__intro">
      <h1 className="h-1" id="journal-title">{t("مجله آبنوس")}</h1>
      <p className="lead">{t("راهنماهای انتخاب و بهره‌برداری تجهیزات تصفیه آب صنعتی")}</p>
    </header>
    <ul className="projects-grid">
      {articles.map(({ title, intro, body }) => <li key={title}>
        <h2 className="h-3">{t(title)}</h2>
        <p className="muted">{t(intro)}</p>
        <details><summary>{t("ادامه مطلب")}</summary><p>{t(body)}</p></details>
      </li>)}
    </ul>
    <a className="btn btn--outline company-page__archive" href="https://abnoos-p.com/blog/">{t("آرشیو مطالب")}</a>
  </section>;
}
