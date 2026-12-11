"use client";

import { useSiteLanguage } from "@/lib/site-language";
import type { ReactNode } from "react";
import { SiteUIProvider } from "@/components/overlays";
import { Header } from "@/components/Header";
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
  return (
    <AccountProvider>
      <CartProvider>
        <SiteUIProvider>
          <a href="#main" className="skip-link">{t("رفتن به محتوای اصلی")}</a>
          <Header />
          <main id="main" className="site-main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <CartFlash />
          <StorefrontChat />
        </SiteUIProvider>
      </CartProvider>
    </AccountProvider>
  );
}
