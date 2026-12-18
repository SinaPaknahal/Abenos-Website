"use client";

import { useSiteLanguage } from "@/lib/site-language";
import type { ReactNode } from "react";
import { SiteUIProvider } from "@/components/overlays";
import { Header } from "@/components/Header";
import { useNav } from "@/lib/nav";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/store/cart";
import { AccountProvider } from "@/store/account";
import { CartFlash } from "./CartFlash";
import { StorefrontChat } from "@/components/SupportChat";
import { SiteLanguageProvider } from "@/lib/site-language";

export function SiteShell({ children }: { children: ReactNode }) {
  return <SiteLanguageProvider><SiteContent>{children}</SiteContent></SiteLanguageProvider>;
}

function SiteContent({ children }: { children: ReactNode }) {
  const { t } = useSiteLanguage();
  const page = useNav().path.split("?")[0].replace(/\/$/, "");
  const isHome = page === "";
  const isStore = /^\/(products|cart|checkout|account|login|register)(\/|$)/.test(page);
  return (
    <AccountProvider>
      <CartProvider>
        <SiteUIProvider>
          <a href="#main" className="skip-link">{t("رفتن به محتوای اصلی")}</a>
          <Header />
          <main id="main" className={isHome || isStore ? "site-main" : "site-main site-main--company"} tabIndex={-1}>
            {children}
          </main>
          {!isHome && <Footer />}
          <CartFlash />
          <StorefrontChat />
        </SiteUIProvider>
      </CartProvider>
    </AccountProvider>
  );
}
