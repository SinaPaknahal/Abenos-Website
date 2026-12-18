"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { companyFaqs } from "@/content/site";
import { useSiteLanguage } from "@/lib/site-language";
import { NavLink } from "@/lib/nav";
import { journalBlocks } from "./journalSections";

import type { JournalPost } from "./journal.server";

const aboutServices = [
  ["drop", "مشاوره و طراحی", "کیفیت آب ورودی و نیاز مصرف را بررسی می‌کنیم تا مشخصات فنی سیستم متناسب با پروژه تعیین شود."],
  ["layers", "ساخت و راه‌اندازی", "سیستم تصفیه را طراحی و می‌سازیم و نصب، راه‌اندازی و آموزش بهره‌برداری را انجام می‌دهیم."],
  ["shield", "پشتیبانی و تأمین قطعات", "پس از راه‌اندازی، برای سرویس دوره‌ای، عیب‌یابی، تعمیر و تأمین قطعات در کنار بهره‌بردار هستیم."],
] as const;

type OrgNode = { title: string; reports?: OrgNode[] };

// Reporting lines follow the organizational chart published by Abnoos Palayesh.
const orgDepartments: OrgNode[] = [
  { title: "مدیر اداری", reports: [
    { title: "بازاریابی و بازرگانی", reports: [{ title: "واحد بازاریابی و بازرگانی" }] },
    { title: "تدارکات", reports: [{ title: "واحد تدارکات سایت" }] },
    { title: "مدیر فروش", reports: [{ title: "کارشناسان فروش و نمایندگان سراسر کشور" }] },
  ] },
  { title: "مدیر مالی", reports: [
    { title: "حسابداری", reports: [{ title: "کارشناس حسابداری سایت" }] },
  ] },
  { title: "مدیر فنی", reports: [
    { title: "مدیر کارگاه", reports: [{ title: "بخش کارگاهی" }] },
    { title: "کارشناس بخش شیمی و آزمایشگاه", reports: [{ title: "واحد کنترل کیفیت سایت" }] },
    { title: "کارشناس فنی", reports: [
      "مدیر سایت مربوطه", "مدیر سایت نهبندان", "مدیر سایت شهرضا", "مدیر سایت زاهدان",
    ].map((title) => ({ title, reports: [{ title: "اپراتور" }] })) },
  ] },
];

function OrgBranches({ nodes }: { nodes: OrgNode[] }) {
  const { t } = useSiteLanguage();
  return <ul>{nodes.map(({ title, reports }) => <li key={title}>
    <span>{t(title)}</span>
    {reports && <OrgBranches nodes={reports} />}
  </li>)}</ul>;
}

function AboutOrgChart() {
  const { t } = useSiteLanguage();
  const [active, setActive] = useState(0);
  const department = orgDepartments[active];
  return <section className="about-org" aria-labelledby="about-org-title">
    <h2 className="h-2" id="about-org-title">{t("چارت سازمانی")}</h2>
    <ul className="about-org__tree">
      <li>
        <div className="about-org__root"><Icon name="user" size={22} />{t("مدیرعامل")}</div>
        <ul className="about-org__departments">
          {orgDepartments.map(({ title }, index) => <li key={title}>
            <button type="button" className="about-org__department about-org__selector"
              aria-pressed={active === index} aria-controls="about-org-reports" onClick={() => setActive(index)}>
                <span className="about-org__department-icon">
                  <Icon name={index === 0 ? "layers" : index === 1 ? "doc" : "drop"} size={22} />
                </span>
                <span>{t(title)}</span>
                <Icon className="about-org__chevron" name="chevron" size={16} />
            </button>
          </li>)}
        </ul>
        <section className="about-org__reports" id="about-org-reports" aria-labelledby="about-org-active">
          <h3 id="about-org-active">{t(department.title)}</h3>
          {department.reports && <OrgBranches nodes={department.reports} />}
        </section>
      </li>
    </ul>
  </section>;
}

export function AboutView({ copy }: { copy?: { aboutLead?: string; aboutDetails?: string } } = {}) {
  const { t } = useSiteLanguage();
  return <section className="container section company-page company-page--stacked company-page--about" aria-labelledby="about-title">
    <header className="company-hero">
      <Icon className="company-hero__watermark" name="drop" />
      <div className="company-hero__copy">
        <p className="eyebrow">{t("درباره ما")}</p>
        <h1 className="h-1" id="about-title">{t("آبنوس پالایش")}</h1>
        <p className="lead company-hero__intro">{copy?.aboutLead || t("سیستم‌های تصفیه آب و فاضلاب را برای صنایع، مراکز درمانی و تأسیسات آب طراحی، اجرا و پشتیبانی می‌کنیم.")}</p>
        <p className="company-hero__intro">{copy?.aboutDetails || t(companyFaqs[2].answer)}</p>
        <NavLink className="btn btn--accent" to="/projects">{t("پروژه‌ها")} <Icon name="arrow" /></NavLink>
      </div>
      <div className="company-hero__panel about-history">
        <h2 className="h-3">{t("مسیر آبنوس پالایش")}</h2>
        <ol>
          <li><strong>{t("۱۳۸۲")}</strong><p>{t("آغاز فعالیت با نام کارا صنعت هامون")}</p></li>
          <li><strong>{t("۱۳۸۸")}</strong><p>{t("ادامه فعالیت با نام آبنوس پالایش")}</p></li>
        </ol>
      </div>
    </header>
    <section className="about-services" aria-labelledby="services">
      <h2 className="h-2" id="services">{t("خدمات آبنوس پالایش")}</h2>
      <ol className="about-services__list">
        {aboutServices.map(([icon, title, description]) => <li key={title}>
          <span className="about-services__icon"><Icon name={icon} size={22} /></span>
          <h3 className="h-3">{t(title)}</h3>
          <p>{t(description)}</p>
        </li>)}
      </ol>
    </section>
    <section className="about-details" aria-labelledby="about-team-title">
      <div>
        <h2 className="h-2" id="about-team-title">{t("تیم فنی")}</h2>
        <p>{t("طراحی سیستم با همکاری متخصصان فرایند، برق، مکانیک و بهداشت محیط انجام می‌شود. در پیشنهاد فنی، کیفیت آب، ظرفیت موردنیاز و هزینهٔ تجهیزات در کنار هم بررسی می‌شوند.")}</p>
      </div>
      <div>
        <h3 className="h-3">{t("خدمات در دورهٔ بهره‌برداری")}</h3>
        <p>{t("آموزش کار با دستگاه همراه راه‌اندازی ارائه می‌شود. خدمات پس از فروش شامل گارانتی، سرویس دوره‌ای و ارتقای تجهیزات است. عیب‌یابی و تعمیر سیستم‌های سایر سازندگان نیز انجام می‌شود.")}</p>
        <h3 className="h-3">{t("آموزش و کیفیت خدمات")}</h3>
        <p>{t("کارکنان و نمایندگان خدمات پس از فروش دوره‌های آموزشی می‌گذرانند. بازخورد مشتریان و فرایندهای مدیریت کیفیت به بهبود ساخت تجهیزات و خدمات کمک می‌کنند.")}</p>
      </div>
    </section>
    <AboutOrgChart />
  </section>;
}


function JournalCover({ post, lazy = false }: { post: JournalPost; lazy?: boolean }) {
  return <div className="journal-cover" aria-hidden="true">
    {post.image ? <img src={"/api/journal-image/" + encodeURIComponent(post.slug) + "/"} alt="" loading={lazy ? "lazy" : undefined} decoding="async" /> : <Icon name="drop" size={76} />}
  </div>;
}

export function JournalView({ posts }: { posts: JournalPost[] }) {
  const { t } = useSiteLanguage();
  return <section className="container section company-page company-page--stacked company-page--journal">
    <header className="company-page__intro journal-intro">
      <h1 className="h-1">{t("مجله آبنوس")}</h1>
      <p className="lead">{t("راهنماهای انتخاب و بهره‌برداری تجهیزات تصفیه آب صنعتی")}</p>
    </header>
    <ul className="journal-grid">{posts.map((post) => <li key={post.slug}>
      <JournalCover post={post} lazy />
      <div className="journal-card__copy">
        <h2 className="h-3">{t(post.title)}</h2>
        <p className="muted">{t(post.intro)}</p>
        <NavLink className="btn btn--outline" to={"/journal/" + encodeURIComponent(post.slug) + "/"}>{t("ادامه مطلب")} <Icon name="arrow" /></NavLink>
      </div>
    </li>)}</ul>
  </section>;
}

export function JournalArticle({ post }: { post: JournalPost }) {
  const { t } = useSiteLanguage();
  const blocks = journalBlocks(post.body).map(({ heading, text }) => ({ heading: heading ? t(heading) : null, text: t(text) }));
  const figures = (section: number) => post.editorial?.images?.filter((image) => image.section === section).map(({ src, alt }, index) =>
    <figure className="journal-article__figure" key={src + index}><img src={src} alt={alt} loading="lazy" decoding="async" /></figure>,
  );
  const headings = blocks.flatMap(({ heading }, index) => heading ? [{ heading, id: "article-section-" + (index + 1) }] : []);
  return <article className="container section company-page journal-article">
    <header className="journal-article__intro" data-cover={post.image || undefined}>
      <div className="journal-article__heading">
      <NavLink to="/journal" className="journal-article__back"><Icon name="arrow" size={16} />{t("بازگشت به مجله آبنوس")}</NavLink>
      <h1 className="h-1">{t(post.title)}</h1>
      <p className="lead">{t(post.intro)}</p>
      </div>
      {post.image && <JournalCover post={post} />}
    </header>
    <div className="journal-article__layout" data-contents={headings.length > 1 || undefined}>
      {headings.length > 1 && <nav className="journal-article__contents" aria-label={t("فهرست مقاله")}>
        <h2>{t("در این مقاله")}</h2>
        <ul>{headings.map(({ heading, id }) => <li key={id}><a href={"#" + id}>{heading}</a></li>)}</ul>
      </nav>}
      <div className="journal-article__body">{blocks.map(({ heading, text }, index) => <div key={index}>
        {heading && <h2 id={"article-section-" + (index + 1)}>{heading}</h2>}
        {text && <p>{text}</p>}
        {heading && figures(headings.findIndex(({ id }) => id === "article-section-" + (index + 1)) + 1)}
      </div>)}
        {figures(0)}
        {post.editorial?.images?.filter(({ section }) => section > headings.length).map(({ src, alt }, index) => <figure className="journal-article__figure" key={src + index}><img src={src} alt={alt} loading="lazy" decoding="async" /></figure>)}
        {!!post.editorial?.sources?.length && <section><h2>{t("منابع")}</h2><ul>{post.editorial.sources.map((url, index) => <li key={url + index}><a href={url} target="_blank" rel="noopener noreferrer"><bdi>{url}</bdi></a></li>)}</ul></section>}
      </div>
    </div>
  </article>;
}
