/**
 * Single-file preview build (hash routing) of the same UI the Next.js app renders.
 * Used to share an interactive design preview where a Node server is not available.
 */
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavProvider, scrollToId, type NavApi } from "@/lib/nav";
import { SiteShell, HomeView } from "@/site/SiteShell";
import { CatalogView } from "@/site/CatalogView";
import { ProductView } from "@/site/ProductView";
import { TemplatesView } from "@/site/TemplatesView";
import { CartView } from "@/site/CartView";
import { CheckoutView } from "@/site/CheckoutView";
import { LoginView, RegisterView } from "@/site/AuthViews";
import { AccountView } from "@/site/AccountView";
import { applyStudio, readStudio } from "@/lib/studio";
import "@/styles/index.css";

const SECTION_IDS = new Set(["about", "solutions", "applications", "contact", "main", "footer"]);

const STORE_PAGES = new Set(["cart", "checkout", "login", "register", "account"]);

/** "#login?next=/checkout" style query on simple pages, "#products-ro-seawater" for the shop */
function hashToPath(hash: string): { path: string; section?: string } {
  const h = hash.replace(/^#/, "");
  const [name, query] = h.split("?");
  if (!name || name === "home") return { path: "/" };
  if (name === "products") return { path: "/products" };
  if (name.startsWith("products-")) {
    const [cat, sub] = name.slice(9).split("-");
    return { path: `/products?cat=${cat}${sub ? `&sub=${sub}` : ""}` };
  }
  if (name.startsWith("product-")) return { path: `/products/${name.slice(8)}` };
  if (name === "templates") return { path: "/templates" };
  if (STORE_PAGES.has(name)) return { path: `/${name}${query ? "?" + query : ""}` };
  if (SECTION_IDS.has(name)) return { path: "/", section: name };
  return { path: "/" };
}

function pathToHash(to: string): string {
  const [p, section] = to.split("#");
  if (section) return "#" + section;
  const [path, q] = p.split("?");
  const params = new URLSearchParams(q ?? "");
  const cat = params.get("cat");
  const sub = params.get("sub");
  if (path === "/" || path === "") return "#home";
  if (path === "/products") return cat ? `#products-${cat}${sub ? "-" + sub : ""}` : "#products";
  if (path.startsWith("/products/")) return `#product-${path.slice(10)}`;
  if (path === "/templates") return "#templates";
  const name = path.slice(1);
  if (STORE_PAGES.has(name)) return `#${name}${q ? "?" + q : ""}`;
  return "#home";
}

function HashApp() {
  const [route, setRoute] = useState(() => hashToPath(location.hash));
  useEffect(() => {
    const onHash = () => setRoute(hashToPath(location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    if (route.section) requestAnimationFrame(() => document.getElementById(route.section!)?.scrollIntoView());
    else window.scrollTo({ top: 0 });
  }, [route]);

  const push = useCallback((to: string) => {
    const h = pathToHash(to);
    if (location.hash === h) {
      const r = hashToPath(h);
      if (r.section) scrollToId(r.section);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } else location.hash = h;
  }, []);
  const api = useMemo<NavApi>(() => ({ path: route.path, push, hrefFor: pathToHash }), [route.path, push]);

  const [base] = route.path.split("?");
  let view = <HomeView />;
  if (base === "/products") view = <CatalogView />;
  else if (base.startsWith("/products/")) view = <ProductView slug={base.slice(10)} />;
  else if (base === "/templates") view = <TemplatesView />;
  else if (base === "/cart") view = <CartView />;
  else if (base === "/checkout") view = <CheckoutView />;
  else if (base === "/login") view = <LoginView />;
  else if (base === "/register") view = <RegisterView />;
  else if (base === "/account") view = <AccountView />;

  return (
    <NavProvider value={api}>
      <SiteShell>{view}</SiteShell>
    </NavProvider>
  );
}

document.documentElement.lang = "fa";
document.documentElement.dir = "rtl";
applyStudio(readStudio());
createRoot(document.getElementById("root")!).render(<HashApp />);
