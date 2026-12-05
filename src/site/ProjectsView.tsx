"use client";

import { headerText } from "@/content/header-language";
import { projects } from "@/content/site";
import { useSiteLanguage } from "@/lib/site-language";
import { NavLink } from "@/lib/nav";

export function ProjectsView() {
  const { language, t } = useSiteLanguage();
  return (
    <section className="container section company-page" aria-labelledby="projects-title">
      <header className="company-page__intro">
        <h1 className="h-1" id="projects-title">{headerText(language, "پروژه‌ها")}</h1>
        <p className="lead">{t("منتخبی از مجموعه‌هایی که آبنوس پالایش برای آن‌ها پروژه اجرا کرده است.")}</p>
        <NavLink className="btn btn--accent" to="/#contact">{t("تماس با ما")}</NavLink>
      </header>
      <ul className="projects-grid">
        {projects.map(({ name, description }) => (
          <li key={name}>
            <h2 className="h-3">{t(name)}</h2>
            <p className="muted">{t(description)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
