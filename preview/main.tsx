/**
 * Single-file preview build (hash routing) of the same UI the Next.js app renders.
 * Used to share an interactive design preview where a Node server is not available.
 */
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavProvider, scrollToId, type NavApi } from "@/lib/nav";
import { NotificationProvider } from "@/components/Notifications";
import { SiteShell } from "@/site/SiteShell";
import { CatalogView } from "@/site/CatalogView";
import { ProductView } from "@/site/ProductView";
import { ImmersiveHome } from "@/templates/immersive/Home";
import { CartView } from "@/site/CartView";
import { CheckoutView } from "@/site/CheckoutView";
import { LoginView, RegisterView } from "@/site/AuthViews";
import { AccountView } from "@/site/AccountView";
import { ProjectsView } from "@/site/ProjectsView";
import { AboutView, JournalArticle, JournalView } from "@/site/CompanyPages";
import { journalSamples } from "@/site/journalSamples";
import "@/styles/index.css";

const SECTION_IDS = new Set(["about", "videos", "solutions", "water-solutions", "applications", "honors", "manufactured-products", "clients", "faq", "contact", "main", "footer"]);

const STORE_PAGES = new Set(["cart", "checkout", "login", "register", "account"]);

/** "#login?next=/checkout" style query on simple pages, "#products-ro-seawater" for the shop */
function hashToPath(hash: string): { path: string; section?: string } {
  const h = hash.replace(/^#/, "");
  const [name, query] = h.split("?");
  if (!name || name === "home") return { path: "/" };
  if (name === "products") return { path: query ? `/products?${query}` : "/products" };
  if (name === "projects" || name === "about" || name === "journal") return { path: "/" + name };
  if (name.startsWith("products-")) {
    const [cat, ...segments] = name.slice(9).split("-");
    const sub = segments.join("-");
    return { path: `/products?cat=${cat}${sub ? `&sub=${sub}` : ""}` };
  }
  if (name.startsWith("product-")) return { path: `/products/${name.slice(8)}` };
  if (name.startsWith("journal-")) return { path: `/journal/${name.slice(8)}` };
  if (STORE_PAGES.has(name)) return { path: `/${name}${query ? "?" + query : ""}` };
  if (SECTION_IDS.has(name)) return { path: "/", section: name };
  return { path: "/" };
}

function pathToHash(to: string): string {
  const [p, section] = to.split("#");
  if (section) return "#" + section;
  const [path, q] = p.split("?");
  if (path === "/" || path === "") return "#home";
  if (path === "/products") return q ? `#products?${q}` : "#products";
  if (path === "/projects" || path === "/about" || path === "/journal") return "#" + path.slice(1);
  if (path.startsWith("/products/")) return `#product-${path.slice(10)}`;
  if (path.startsWith("/journal/")) return `#journal-${path.slice(9)}`;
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
  const [base] = route.path.split("?");
  const { section } = route;
  useEffect(() => {
    if (section) requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView());
    else window.scrollTo({ top: 0 });
  }, [base, section]);

  const push = useCallback((to: string) => {
    const h = pathToHash(to);
    if (location.hash === h) {
      const r = hashToPath(h);
      if (r.section) scrollToId(r.section);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } else location.hash = h;
  }, []);
  const replace = useCallback((to: string) => {
    const hash = pathToHash(to);
    history.replaceState(history.state, "", hash);
    setRoute(hashToPath(hash));
  }, []);
  const api = useMemo<NavApi>(() => ({ path: route.path, push, replace, hrefFor: pathToHash }), [route.path, push, replace]);
  let view = <ImmersiveHome />;
  if (base === "/products") view = <CatalogView />;
  else if (base === "/projects") view = <ProjectsView />;
  else if (base === "/about") view = <AboutView />;
  else if (base === "/journal" || base.startsWith("/journal/")) {
    const article = journalSamples.find(({ slug }) => base === "/journal/" + slug);
    view = article ? <JournalArticle post={article} /> : <JournalView posts={journalSamples} />;
  }
  else if (base.startsWith("/products/")) view = <ProductView slug={base.slice(10)} />;
  else if (base === "/cart") view = <CartView />;
  else if (base === "/checkout") view = <CheckoutView />;
  else if (base === "/login") view = <LoginView />;
  else if (base === "/register") view = <RegisterView />;
  else if (base === "/account") view = <AccountView />;

  return (
    <NavProvider value={api}>
      <NotificationProvider><SiteShell>{view}</SiteShell></NotificationProvider>
    </NavProvider>
  );
}

document.documentElement.lang = "fa";
document.documentElement.dir = "rtl";
createRoot(document.getElementById("root")!).render(<HashApp />);
