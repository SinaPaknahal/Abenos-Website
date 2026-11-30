"use client";
import type { ReactNode } from "react";
import { StudioProvider, useStudio } from "@/lib/studio";
import { SiteUIProvider } from "@/components/overlays";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StudioDock } from "@/components/Studio";
import { getTemplateImpl } from "@/templates";
import { CartProvider } from "@/store/cart";
import { AccountProvider } from "@/store/account";
import { CartFlash } from "./CartFlash";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <StudioProvider>
      <AccountProvider>
      <CartProvider>
      <SiteUIProvider>
        <a href="#main" className="skip-link">
          رفتن به محتوای اصلی
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <StudioDock />
        <CartFlash />
      </SiteUIProvider>
      </CartProvider>
      </AccountProvider>
    </StudioProvider>
  );
}

/** Home page: renders the active template's composition. */
export function HomeView() {
  const { template } = useStudio();
  const { Home } = getTemplateImpl(template);
  return <Home key={template} />;
}
