"use client";
import { useEffect, useState } from "react";
import { nav, company } from "@/content/site";
import { NavLink, useNav } from "@/lib/nav";
import { useStudio } from "@/lib/studio";
import { getTemplate } from "@/design/templates";
import { useSiteUI } from "./overlays";
import { useCart } from "@/store/cart";
import { useAccount } from "@/store/account";
import { faDigits } from "@/lib/format";
import { Icon, Logo } from "./ui";

export function Header() {
  const { template } = useStudio();
  const meta = getTemplate(template);
  const { openSearch, openInquiry } = useSiteUI();
  const { path } = useNav();
  const [open, setOpen] = useState(false);
  const cart = useCart();
  const { user } = useAccount();
  const cartLabel = cart.count ? `سبد خرید، ${faDigits(cart.count)} کالا` : "سبد خرید";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={`site-header site-header--${meta.header}`}
        data-scrolled={scrolled || undefined}
        data-home={path === "/" || undefined}
      >
        {/* always rendered, shown by CSS for the "rail" template, so nothing pops in after hydration */}
        <div className="rail-strip" aria-hidden={meta.header !== "rail" || undefined}>
          <div className="container rail-strip__inner">
            <span className="latin">ABNOOS / WATER TREATMENT ENGINEERING</span>
            <span>{company.tagline}</span>
          </div>
        </div>
        <div className="container site-header__inner">
          <NavLink to="/" className="site-header__logo" aria-label="آبنوس، صفحه اصلی">
            <Logo />
          </NavLink>
          <nav className="site-nav" aria-label="منوی اصلی">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="site-actions">
            <button className="btn btn--ghost search-trigger" onClick={openSearch} aria-label="جستجو (کلید /)">
              <Icon name="search" />
              <span className="label">جستجو</span>
              <kbd>/</kbd>
            </button>
            <NavLink to={user ? "/account" : "/login"} className="btn btn--ghost btn--icon hdr-account" aria-label={user ? `حساب کاربری ${user.name}` : "ورود یا ثبت‌نام"}>
              <Icon name="user" size={20} />
            </NavLink>
            <NavLink to="/cart" className="btn btn--ghost btn--icon hdr-cart" aria-label={cartLabel}>
              <Icon name="cart" size={20} />
              {cart.count > 0 && (
                <span className="hdr-cart__n num" aria-hidden="true">
                  {faDigits(cart.count > 99 ? "99+" : cart.count)}
                </span>
              )}
            </NavLink>
            <button className="btn btn--primary btn--sm btn--inquiry" onClick={() => openInquiry({ kind: "consult" })}>
              درخواست مشاوره
            </button>
            <button
              className="btn btn--ghost btn--icon menu-toggle"
              aria-label="باز کردن منو"
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <>
          <div className="drawer-backdrop" onClick={() => setOpen(false)} />
          <div className="drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="منو">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <Logo />
              <button className="btn btn--ghost btn--icon" onClick={() => setOpen(false)} aria-label="بستن منو" autoFocus>
                <Icon name="close" />
              </button>
            </div>
            <nav aria-label="منوی موبایل">
              {nav.map((n) => (
                <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}>
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <button className="btn btn--primary" onClick={() => (setOpen(false), openInquiry({ kind: "consult" }))}>
              درخواست مشاوره
            </button>
            <div className="drawer__store">
              <NavLink to="/cart" className="btn btn--outline" onClick={() => setOpen(false)}>
                <Icon name="cart" /> سبد خرید{cart.count > 0 && <> ({faDigits(cart.count)})</>}
              </NavLink>
              <NavLink to={user ? "/account" : "/login"} className="btn btn--outline" onClick={() => setOpen(false)}>
                <Icon name="user" /> {user ? "حساب کاربری" : "ورود / ثبت‌نام"}
              </NavLink>
            </div>
            <button className="btn btn--outline" onClick={() => (setOpen(false), openSearch())}>
              <Icon name="search" /> جستجو در محصولات
            </button>
          </div>
        </>
      )}
    </>
  );
}
