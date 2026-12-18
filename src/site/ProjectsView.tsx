"use client";

import { useState } from "react";
import Link from "next/link";
import { headerText } from "@/content/header-language";
import { Icon } from "@/components/ui";
import { useSiteLanguage } from "@/lib/site-language";
import type { PublishedProject } from "@/site/publishedProjects.server";
import "./projects.css";

export function ProjectsView({ additions = [], archive = false }: { additions?: PublishedProject[]; archive?: boolean }) {
  const { language, t } = useSiteLanguage();
  const projects = [...additions].sort((a, b) => Number(b.layout === "featured") - Number(a.layout === "featured"));
  return (
    <section className="project-showcase" aria-labelledby="projects-title">
      <header className="project-banner">
        <div>
          <h1 id="projects-title">{headerText(language, "پروژه‌ها")}</h1>
          {archive && <Link className="project-action" href="/projects/">{t("بازگشت به صفحهٔ پروژه‌ها")} <Icon name="arrow" size={15} /></Link>}
          {!archive && <p>{t("نمونه‌ای از پروژه‌های شرکت آبنوس پالایش")}</p>}
          {!archive && !!projects.length && <Link className="project-action" href="/projects/all/">{t("مشاهده همه")} <Icon name="arrow" size={15} /></Link>}
        </div>
        <div className="project-emblem" aria-hidden="true"><i /></div>
      </header>
      {archive && <div id="project-list">
        {projects.map(project => <ProjectCard key={project.id} project={project} />)}
      </div>}
    </section>
  );
}

function ProjectCard({ project }: { project: PublishedProject }) {
  const { t } = useSiteLanguage();
  const { id, title, description, capacity, layout, images = [] } = project;
  const featured = layout === "featured";
  const cover = id === "sehat" && images.includes("/projects/sehat-installation.jpg") ? "/projects/sehat-installation.jpg" : images[0];
  return (
    <article id={"project-" + id} className="project-tile" data-featured={featured || undefined} aria-labelledby={id + "-heading"}>
      <div className="project-summary">
        <div className="project-info">
          <h2 id={id + "-heading"}>{t(title)}</h2>
          <p>{t(description)}</p>
          <div className="project-controls">
            <Link className="project-action" href={"/projects/" + encodeURIComponent(id) + "/"}>
              {t("مشاهده پروژه")} <Icon name="arrow" size={15} />
            </Link>
            {capacity && <strong>{t(capacity)}</strong>}
          </div>
        </div>
        <div className="project-visual" aria-hidden="true">
          {cover ? <img src={cover} alt="" /> : <Icon name={layout === "industrial" ? "layers" : "drop"} size={56} />}
        </div>
      </div>
    </article>
  );
}

export function ProjectDetails({ project }: { project: PublishedProject }) {
  const { t, number } = useSiteLanguage();
  const [selected, setSelected] = useState(0);
  const { title, description, details, category, capacity, capacityDetails, images = [] } = project;

  return (
    <section className="project-showcase" aria-labelledby="project-title">
      <article className="project-tile project-detail" data-gallery={images.length > 0 || undefined}>
        <header className="project-detail-header">
          <Link className="project-action" href="/projects/all/">{t("مشاهده همه")} <Icon name="arrow" size={15} /></Link>
          {category && <p>{t(category)}</p>}
          <h1 id="project-title">{t(title)}</h1>
          <p>{t(description)}</p>
        </header>
        <div className="project-detail-content">
          {(capacity || capacityDetails) && <div className="project-capacity">
            {capacity && <strong>{t(capacity)}</strong>}
            {capacityDetails && <p>{t(capacityDetails)}</p>}
          </div>}
          {details && <p>{t(details)}</p>}

          <Link className="project-action" href="/contact/">{t("تماس با ما")} <Icon name="arrow" size={15} /></Link>
        </div>
        {!!images.length && (
          <div className="project-detail-gallery">
            <a className="project-gallery-main" href={images[selected]}>
              <img src={images[selected]} alt={t(title) + " — " + number(selected + 1)} />
            </a>
            {images.length > 1 && <>
              <p className="project-gallery-count" aria-live="polite">{number(selected + 1)} / {number(images.length)}</p>
              <div className="project-gallery-thumbs">
                {images.map((image, index) => (
                  <button type="button" key={image + index} aria-label={t(title) + " — " + number(index + 1)}
                    aria-pressed={selected === index} onClick={() => setSelected(index)}>
                    <img src={image} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </>}
          </div>
        )}
      </article>
    </section>
  );
}
