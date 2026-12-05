"use client";
/**
 * Tiny navigation abstraction so the same UI runs inside Next.js (real routes)
 * and inside the single-file preview build (hash routes).
 * Paths are always written app-style: "/", "/products", "/products/<slug>", "/#about".
 */
import { createContext, useContext, type AnchorHTMLAttributes, type MouseEvent } from "react";

export type NavApi = {
  path: string; // current pathname, e.g. "/products/industrial-ro"
  push: (to: string) => void;
  replace: (to: string) => void;
  hrefFor: (to: string) => string;
};

const NavContext = createContext<NavApi>({ path: "/", push: () => {}, replace: () => {}, hrefFor: (t) => t });

export const NavProvider = NavContext.Provider;
export const useNav = () => useContext(NavContext);

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  return true;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string };

export function NavLink({ to, onClick, ...rest }: LinkProps) {
  const nav = useNav();
  if (to.startsWith("https://")) return <a {...rest} href={to} onClick={onClick} />;
  const current = to === nav.path || (to !== "/" && !to.includes("#") && nav.path.startsWith(to));
  return (
    <a
      {...rest}
      href={nav.hrefFor(to)}
      aria-current={current ? "page" : undefined}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        nav.push(to);
      }}
    />
  );
}
