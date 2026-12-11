"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Icon, Logo } from "@/components/ui";
import { logout } from "./actions";
import { items, sidebarGroups } from "./navigation";

const navigationNumber = new Intl.NumberFormat("fa-IR");

export function AdminShell({ active, activeFilter, lowStockCount, title, children, allowed, username, roleLabel, productSearch }: {
  active: string; activeFilter?: string; title: string; children: ReactNode; allowed: string[]; username: string; roleLabel: string; productSearch: boolean;
  lowStockCount: number;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  const navigation = (close?: () => void) => (
    <nav className="admin-links" aria-label="مدیریت فروشگاه">
      {sidebarGroups.map(group => ({ ...group, links: group.links.filter(({ key }) => allowed.includes(key)) })).filter(({ links }) => links.length).map((group) => {
        const containsActive = group.links.some(({ key, filter }) => active === key && (key !== "seo" || filter === activeFilter));
        const links = group.links.map(({ key, label, shortLabel, filter }) => {
          const item = items.find((entry) => entry.key === key)!;
          const href = key === "overview" ? "/admin" : "/admin?view=" + key + (filter ? "&" + filter : "");
          const current = active === key && activeFilter === filter;
          const count = key === "inventory" && filter === "stock=low" && lowStockCount > 0
            ? navigationNumber.format(lowStockCount) : undefined;
          const name = label ?? item.label;
          return <Link key={href} href={href} title={name} aria-label={count ? name + " (" + count + ")" : name}
            aria-current={current ? "page" : undefined}
            onClick={close}>
            <Icon name={item.icon} aria-hidden="true" /><span className="admin-nav-label">{key === "overview" && allowed.includes("seo") && !productSearch ? "میز کار سئو" : shortLabel ?? name}</span>
            {count && <span className="admin-nav-count" aria-hidden="true">{count}</span>}
          </Link>;
        });
        return collapsed && !close
          ? <div key={group.label}>{links}</div>
          : <details key={group.label + ":" + containsActive} className="admin-nav-group" open={containsActive} data-active={containsActive}>
              <summary>{group.label}</summary>
              <div>{links}</div>
            </details>;
      })}
    </nav>
  );
  return (
    <div className="admin admin-shell" data-collapsed={collapsed} dir="rtl">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand" aria-label="آبنوس"><Logo compact={collapsed} /></Link>
        {navigation()}
      </aside>
      <dialog ref={drawer} className="admin-drawer" aria-label="منوی مدیریت">
        <div className="admin-drawer-header">
          <Link href="/admin" className="admin-brand" aria-label="آبنوس، داشبورد" onClick={() => drawer.current?.close()}><Logo /></Link>
          <button type="button" className="admin-icon" aria-label="بستن منو" onClick={() => drawer.current?.close()}><Icon name="close" /></button>
        </div>
        {navigation(() => drawer.current?.close())}
      </dialog>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button type="button" className="admin-icon admin-desktop-toggle" aria-label={collapsed ? "باز کردن نوار کناری" : "جمع کردن نوار کناری"} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}><Icon name="menu" /></button>
          <button type="button" className="admin-icon admin-mobile-toggle" aria-label="باز کردن منو" onClick={() => drawer.current?.showModal()}><Icon name="menu" /></button>
          <Link href="/admin" className="admin-topbar-mark" aria-label="آبنوس، داشبورد"><Logo compact /></Link>
          <span className="admin-topbar-title">{title}</span>
          {productSearch && <form action="/admin" className="admin-global-search">
            <input type="hidden" name="view" value="products" />
            <Icon name="search" aria-hidden="true" />
            <input ref={search} name="q" type="search" aria-label="جست‌وجوی محصولات" placeholder="جست‌وجوی محصولات" />
          </form>}
          <details className="admin-popover">
            <summary aria-label="حساب مدیر" title="حساب مدیر"><Icon name="user" /></summary>
            <div className="admin-account-menu">
              <header><span aria-hidden="true"><Icon name="user" /></span><div><strong><bdi>{username}</bdi></strong><small>{roleLabel}</small></div></header>
              <Link href="/admin/?view=account"><Icon name="user" aria-hidden="true" />حساب کاربری من</Link>
              <Link href="/products"><Icon name="cart" aria-hidden="true" />مشاهدهٔ فروشگاه</Link>
              <form action={logout}><button><Icon name="arrow" aria-hidden="true" />خروج از حساب</button></form>
            </div>
          </details>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
