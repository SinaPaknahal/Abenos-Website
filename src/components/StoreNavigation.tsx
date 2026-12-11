"use client";

import { useTaxonomy } from "@/site/taxonomy";
import { useEffect, useId, useRef, useState } from "react";
import { catalogueUrl, type Category } from "@/content/products";
import { headerText, type HeaderLanguage } from "@/content/header-language";
import { NavLink } from "@/lib/nav";
import { Icon } from "./ui";

export function StoreNavigation({ label, language, mobile = false, onNavigate }: { label: string; language: HeaderLanguage; mobile?: boolean; onNavigate?: () => void }) {
  const categories = useTaxonomy();
  const disclosure = useRef<HTMLDetailsElement>(null);
  const panelId = useId();
  const [selected, setSelected] = useState<Category | null>(null);
  const t = (text: string, key?: string) => headerText(language, text, key);

  useEffect(() => {
    if (mobile) return;
    const closeOutside = (event: PointerEvent) => {
      const menu = disclosure.current;
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [mobile]);

  const close = () => {
    if (disclosure.current) disclosure.current.open = false;
    onNavigate?.();
  };

  const categoryLinks = (category: Category) => (
    <ul>
      {category.subs.map((sub) => (
        <li key={sub.id}><NavLink to={catalogueUrl(category.id, sub.id)} onClick={close}><bdi>{t(sub.name, sub.id === "seawater" ? `${category.id}:${sub.id}` : sub.id)}</bdi></NavLink></li>
      ))}
      <li><NavLink to={catalogueUrl(category.id)} className="shop-menu__category" onClick={close}>{t("همه محصولات این دسته")}</NavLink></li>
    </ul>
  );

  return (
    <details
      className="shop-menu"
      ref={disclosure}
      onKeyDown={(event) => {
        const menu = disclosure.current;
        if (event.key !== "Escape" || !menu?.open) return;
        event.stopPropagation();
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }}
    >
      <summary className="shop-menu__trigger" aria-controls={panelId + "-menu"}>{t(label)} <Icon name="chevron" size={14} /></summary>
      <div className="shop-menu__panel" id={panelId + "-menu"}>
        <ul className="shop-menu__grid">
          {categories.map((category) => (
            <li key={category.id} className="shop-menu__group">
              {mobile ? (
                <details name={panelId + "-categories"}>
                  <summary>{t(category.name, `cat:${category.id}`)} <Icon name="chevron" size={14} /></summary>
                  {categoryLinks(category)}
                </details>
              ) : (
                <button
                  type="button"
                  aria-expanded={selected === category}
                  aria-controls={panelId + "-subcategories"}
                  onClick={() => setSelected(selected === category ? null : category)}
                >
                  {t(category.name, `cat:${category.id}`)} <Icon name="chevron" size={14} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        {!mobile && (
          <div className="shop-menu__links" id={panelId + "-subcategories"} hidden={!selected}>
            {selected && categoryLinks(selected)}
          </div>
        )}
        <NavLink to={catalogueUrl()} className="shop-menu__catalogue" onClick={close}>
          {t("ورود به فروشگاه")} <Icon name="arrow" size={16} aria-hidden="true" />
        </NavLink>
      </div>
    </details>
  );
}
