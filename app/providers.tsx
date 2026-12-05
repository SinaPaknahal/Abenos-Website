"use client";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { NavProvider, scrollToId, type NavApi } from "@/lib/nav";
import { CatalogueContext } from "@/site/catalogue";
import type { Category, Product } from "@/content/products";
import { TaxonomyContext } from "@/site/taxonomy";
import { SiteShell } from "@/site/SiteShell";

/** "/products?cat=ro" -> "/products/?cat=ro" (matches trailingSlash export) */
const withSlash = (to: string) => {
  const [pathAndQuery, hash] = to.split("#");
  const [p, q] = pathAndQuery.split("?");
  const path = p === "" || p === "/" ? "/" : p.endsWith("/") ? p : p + "/";
  return path + (q ? "?" + q : "") + (hash ? "#" + hash : "");
};

function NextNav({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  useEffect(() => {
    const sync = () => setSearch(window.location.search.slice(1));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pathname]);

  const base = pathname.replace(/\/$/, "") || "/";
  const path = base + (search ? "?" + search : "");

  const push = useCallback(
    (to: string) => {
      const [, hash] = to.split("#");
      const target = to.split("#")[0] || "/";
      if (hash && (target === "/" ? base === "/" : target === base)) {
        scrollToId(hash);
        history.replaceState(null, "", "#" + hash);
        return;
      }
      const q = target.split("?")[1] ?? "";
      setSearch(q);
      router.push(withSlash(to));
    },
    [base, router]
  );

  const replace = useCallback((to: string) => {
    const url = new URL(withSlash(to), window.location.href);
    window.history.replaceState(window.history.state, "", url);
    setSearch(url.search.slice(1));
  }, []);

  const api = useMemo<NavApi>(() => ({ path, push, replace, hrefFor: withSlash }), [path, push, replace]);
  return <NavProvider value={api}>{children}</NavProvider>;
}

export function Providers({ children, products, taxonomy }: { children: ReactNode; products: Product[]; taxonomy: Category[] }) {
  const path = usePathname();
  if (path === "/admin" || path.startsWith("/admin/")) return children;
  return <TaxonomyContext.Provider value={taxonomy}>{
    <NextNav>
      <CatalogueContext.Provider value={products}><SiteShell>{children}</SiteShell></CatalogueContext.Provider>
    </NextNav>
  }</TaxonomyContext.Provider>;
}
