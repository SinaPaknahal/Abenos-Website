"use client";
import { useEffect, useRef, useState } from "react";
import { headerLanguages, headerText, type HeaderLanguage } from "@/content/header-language";
import { NavLink, useNav } from "@/lib/nav";
import { useSiteUI } from "./overlays";
import { Icon, Logo } from "./ui";
import { StoreNavigation } from "./StoreNavigation";
import { useSiteLanguage } from "@/lib/site-language";
import { useCart } from "@/store/cart";
import { useAccount } from "@/store/account";

function LanguageFlag({ language }: { language: HeaderLanguage }) {
  return (
    <svg className="header-language__flag" viewBox="0 0 30 20" aria-hidden="true">
      {language === "en" ? <>
        <path fill="#012169" d="M0 0h30v20H0z" />
        <path stroke="#fff" strokeWidth="4" d="m0 0 30 20M30 0 0 20" />
        <path stroke="#c8102e" strokeWidth="1.5" d="m0 0 30 20M30 0 0 20" />
        <path stroke="#fff" strokeWidth="7" d="M15 0v20M0 10h30" />
        <path stroke="#c8102e" strokeWidth="4" d="M15 0v20M0 10h30" />
      </> : <>
        <path fill={language === "fa" ? "#239f40" : language === "ru" ? "#fff" : "#ce1126"} d="M0 0h30v7H0z" />
        <path fill={language === "ru" ? "#0039a6" : "#fff"} d="M0 7h30v6H0z" />
        <path fill={language === "ar-IQ" ? "#111" : "#ce1126"} d="M0 13h30v7H0z" />
        {language === "fa" && <path fill="none" stroke="#ce1126" strokeWidth=".8" d="M15 7v6m-2.1-5.3c-1.6 2 0 4 2.1 4.8 2.1-.8 3.7-2.8 2.1-4.8m-3.1 0c-.5 2 .3 3.4 1 4.4.7-1 1.5-2.4 1-4.4" />}
        {language === "ar-IQ" && <text x="15" y="12" textAnchor="middle" fill="#007a3d" fontSize="4.3" fontWeight="bold">الله أكبر</text>}
      </>}
    </svg>
  );
}

const homeNav = [
  { label: "صفحه اصلی", to: "/" },
  { label: "محصولات", to: "/products" },
  { label: "پروژه‌ها", to: "/projects" },
  { label: "درباره ما", to: "/about" },
  { label: "خدمات", to: "/about#services" },
  { label: "مجله آبنوس", to: "/journal" },
  { label: "تماس با ما", to: "/contact" },
];

export function Header() {
  const { openSearch, openInquiry } = useSiteUI();
  const { path } = useNav();
  const [open, setOpen] = useState(false);
  const { language, setLanguage } = useSiteLanguage();
  const { count } = useCart();
  const { user } = useAccount();
  const languageMenu = useRef<HTMLDetailsElement>(null);
  const t = (text: string) => headerText(language, text);
  const [scrolled, setScrolled] = useState(false);
  const isHome = path === "/";
  const [page] = path.split("?");
  const isShop = /^(?:\/products(?:\/|$)|\/(?:cart|checkout|login|register|account)$)/.test(page);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const menu = languageMenu.current;
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
      document.querySelectorAll<HTMLDetailsElement>(".header-services[open]").forEach((services) => {
        if (!services.contains(event.target as Node)) services.open = false;
      });
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    let pastHeroTop = window.scrollY > 24;
    const onScroll = () => {
      const next = window.scrollY > 24;
      if (next === pastHeroTop) return;
      pastHeroTop = next;
      setScrolled(next);
    };
    setScrolled(pastHeroTop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);
  useEffect(() => {
    setOpen(false);
    document.querySelectorAll<HTMLDetailsElement>(".header-services[open]").forEach((menu) => { menu.open = false; });
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={isShop ? "site-header site-header--shop" : "site-header"}
        lang={language}
        data-scrolled={scrolled || undefined}
        data-home={isHome || undefined}
        data-company={!isShop || undefined}
      >
        <div className="container site-header__inner">
          <NavLink to="/" className="site-header__logo" aria-label={t("آبنوس، صفحه اصلی")}>
            <Logo />
          </NavLink>
          {isShop ? (
            <nav className="shop-header-nav" aria-label={t("منوی اصلی")}>
              <NavLink to="/products" className="shop-header-nav__store" aria-current={page === "/products" ? "page" : undefined}>
                {t("فروشگاه")}
              </NavLink>
              <NavLink to="/" className="shop-header-nav__home">{t("خانه")}</NavLink>
            </nav>
          ) : (
            <nav className="site-nav" aria-label={t("منوی اصلی")}>
              {homeNav.map((n) => n.to === "/products" ? (
                <StoreNavigation key={n.to} label={language !== "fa" ? "فروشگاه" : n.label} language={language} />
              ) : n.to === "/about#services" ? (
                <details key={n.to} className="shop-menu header-services" onKeyDown={(event) => {
                  if (event.key !== "Escape" || !event.currentTarget.open) return;
                  event.stopPropagation();
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }}>
                  <summary className="shop-menu__trigger">{t(n.label)} <Icon name="chevron" size={14} /></summary>
                  <div className="shop-menu__panel">
                    <NavLink className="shop-menu__category" to={n.to} onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; setOpen(false); }}>{t("خدمات آبنوس پالایش")}</NavLink>
                  </div>
                </details>
              ) : (
                <NavLink key={n.to} to={n.to}>{language !== "fa" && n.to === "/" ? t("خانه") : t(n.label)}</NavLink>
              ))}
            </nav>
          )}
          <div className="site-actions">
            {!isShop && <button className="btn btn--ghost search-trigger" onClick={openSearch} aria-label={t("جستجو")} aria-keyshortcuts="/">
              <Icon name="search" />
              <span className="label">{t("جستجو")}</span>
              <kbd>/</kbd>
            </button>}
            <details className="header-language" ref={languageMenu} onKeyDown={(event) => {
              const menu = event.currentTarget;
              if (event.key !== "Escape" || !menu.open) return;
              event.stopPropagation();
              menu.open = false;
              menu.querySelector("summary")?.focus();
            }}>
              <summary aria-label={`${t("زبان")} · ${headerLanguages[language].name}`}>
                <span className="header-language__mark"><LanguageFlag language={language} /></span>
                <bdi className="header-language__name" aria-hidden="true">{headerLanguages[language].name}</bdi>
                <bdi className="header-language__short" aria-hidden="true">{headerLanguages[language].short}</bdi>
                <Icon name="chevron" size={12} aria-hidden="true" />
              </summary>
              <ul>
                {(Object.keys(headerLanguages) as HeaderLanguage[]).map((code) => (
                  <li key={code}>
                    <button type="button" lang={code} aria-pressed={language === code} onClick={() => {
                      setLanguage(code);
                      if (languageMenu.current) languageMenu.current.open = false;
                      languageMenu.current?.querySelector("summary")?.focus();
                    }}>
                      <LanguageFlag language={code} />
                      <bdi>{headerLanguages[code].name}</bdi>
                      <span className="header-language__current" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </details>
            {isShop && (
              <>
                <NavLink to={user ? "/cart" : "/login?next=%2Fcart"} className="btn btn--ghost btn--icon shop-header-cart" aria-label={t("سبد خرید")} title={t("سبد خرید")}>
                  <Icon name="cartStore" size={22} aria-hidden="true" />
                  {user && count > 0 && <span className="shop-header-cart__count num">{new Intl.NumberFormat(language).format(count)}</span>}
                </NavLink>
                <NavLink to={user ? "/account" : "/login"} className="btn btn--ghost btn--icon shop-header-account" aria-label={t(user ? "حساب کاربری" : "ورود / ثبت‌نام")} title={t(user ? "حساب کاربری" : "ورود / ثبت‌نام")}>
                  <Icon name="accountStore" size={22} aria-hidden="true" />
                </NavLink>
              </>
            )}
            {!isShop && <button className="btn btn--primary btn--sm btn--inquiry" onClick={() => openInquiry({ kind: "consult" })}>
              {t("درخواست مشاوره")}
            </button>}
            {!isShop && <button
              className="btn btn--ghost btn--icon menu-toggle"
              aria-label={t("باز کردن منو")}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" size={22} />
            </button>}
          </div>
        </div>
      </header>

      {open && !isShop && (
        <>
          <div className="drawer-backdrop" onClick={() => setOpen(false)} />
          <div className="drawer" id="mobile-drawer" lang={language} role="dialog" aria-modal="true" aria-label={t("منو")}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <Logo />
              <button className="btn btn--ghost btn--icon" onClick={() => setOpen(false)} aria-label={t("بستن منو")} autoFocus>
                <Icon name="close" />
              </button>
            </div>
            <nav aria-label={t("منوی موبایل")}>
              {homeNav.map((n) => n.to === "/products" ? (
                <StoreNavigation key={n.to} label={n.label} language={language} mobile onNavigate={() => setOpen(false)} />
              ) : n.to === "/about#services" ? (
                <details key={n.to} className="shop-menu header-services" onKeyDown={(event) => {
                  if (event.key !== "Escape" || !event.currentTarget.open) return;
                  event.stopPropagation();
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }}>
                  <summary className="shop-menu__trigger">{t(n.label)} <Icon name="chevron" size={14} /></summary>
                  <div className="shop-menu__panel">
                    <NavLink className="shop-menu__category" to={n.to} onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; setOpen(false); }}>{t("خدمات آبنوس پالایش")}</NavLink>
                  </div>
                </details>
              ) : (
                <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}>
                  {t(n.label)}
                </NavLink>
              ))}
            </nav>
            <button className="btn btn--primary" onClick={() => (setOpen(false), openInquiry({ kind: "consult" }))}>
              {t("درخواست مشاوره")}
            </button>
            <button className="btn btn--outline" onClick={() => (setOpen(false), openSearch())}>
              <Icon name="search" /> {t("جستجو در محصولات")}
            </button>
          </div>
        </>
      )}
    </>
  );
}
