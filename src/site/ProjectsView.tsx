"use client";

import { headerText } from "@/content/header-language";
import { Icon } from "@/components/ui";
import { useSiteLanguage } from "@/lib/site-language";
import { NavLink } from "@/lib/nav";

import type { PublishedProject } from "@/site/publishedProjects.server";

export function ProjectsView({ additions = [] }: { additions?: PublishedProject[] }) {
  const { language, t } = useSiteLanguage();
  const featured = additions.find(({ layout }) => layout === "featured");
  const installations = additions.filter(({ layout, images }) => !layout || layout === "featured" || images?.length);
  const illustrated = additions.filter(({ layout, images }) => (layout === "water" || layout === "industrial") && !images?.length);
  return (
    <section className="container section company-page company-page--stacked" aria-labelledby="projects-title">
      <header className="company-hero">
        <Icon className="company-hero__watermark" name="drop" />
        <div className="company-hero__copy">
          <p className="eyebrow">{t("نمونه‌های اجرا")}</p>
          <h1 className="h-1" id="projects-title">{headerText(language, "پروژه‌ها")}</h1>
          <p className="lead company-hero__intro">{t("منتخبی از مجموعه‌هایی که آبنوس پالایش برای آن‌ها پروژه اجرا کرده است.")}</p>
          <NavLink className="btn btn--accent" to="/#contact">{t("تماس با ما")} <Icon name="arrow" /></NavLink>
        </div>
        {featured && (featured.capacity || featured.capacityDetails) && <div className="company-hero__panel project-feature__spec">
          <h2 className="h-3">{t(featured.title)}</h2>
          <span>{t("ظرفیت اعلام‌شدهٔ سامانه")}</span>
          {featured.capacity && <strong>{t(featured.capacity)}</strong>}
          {featured.capacityDetails && <span>{t(featured.capacityDetails)}</span>}
        </div>}
      </header>
      {[...installations].sort((a, b) => Number(b.layout === "featured") - Number(a.layout === "featured")).map(({ id, title, description, category, details, images }) => <article className="project-installation project-case" key={id} id={"project-" + id}>
        <header className="project-installation__heading">
          {category && <p className="eyebrow"><Icon name="drop" />{t(category)}</p>}
          <h2 className="h-2">{t(title)}</h2>
        </header>
        <div className="project-installation__description"><p className="project-case__description">{t(description)}</p>{details && <p className="muted project-case__description">{t(details)}</p>}</div>
        {!!images?.length && <div className="project-installation__photos" data-single={images.length === 1 || undefined}>
          {images.map((image, index) => <img key={image + index} src={image} alt={title + " — " + (index + 1)} loading="lazy" decoding="async" />)}
        </div>}
      </article>)}
      {illustrated.map(({ id, title, description, details, category, layout }) => (
        <article className="project-case project-case--split" key={id} id={"project-" + id} aria-labelledby={`project-${id}-title`}>
          <div className="project-case__copy">
            {category && <p className="eyebrow">{t(category)}</p>}
            <h2 className="h-2" id={`project-${id}-title`}>{t(title)}</h2>
            <p>{t(description)}</p>
            {details && <p>{t(details)}</p>}
          </div>
          <figure className={`project-case__art project-case__art--${id}`}>
            <Icon name={layout === "water" ? "drop" : "layers"} size={116} />
            <figcaption>{t("تصویر مفهومی")}</figcaption>
          </figure>
        </article>
      ))}
    </section>
  );
}

