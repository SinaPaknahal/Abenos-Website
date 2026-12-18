import { Suspense } from "react";
import Loading from "./loading";
import { StoreSettingsProvider } from "@/site/StoreSettingsProvider";
import { readStoreSettings } from "@/site/storeControl.server";
import { salesOpen } from "@/site/storeControl";
import { NotificationProvider } from "@/components/Notifications";
import type { Metadata, Viewport } from "next";
import { readCatalogue } from "@/site/catalogue.server";
import { readTaxonomy } from "@/site/taxonomy.server";
import { Providers } from "./providers";
import "@/styles/index.css";

export const metadata: Metadata = {
  title: { default: "آبنوس | مهندسی تصفیه و شیرین‌سازی آب صنعتی", template: "%s | آبنوس" },
  description:
    "آبنوس؛ سیستم‌های تصفیه آب، آب‌شیرین‌کن‌های اسمز معکوس (RO) و تجهیزات صنعتی وابسته برای صنایع، مجتمع‌ها و تأسیسات ساحلی.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@200..900&family=IBM+Plex+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>
        <Suspense fallback={<Loading />}><StoreProviders>{children}</StoreProviders></Suspense>
      </body>
    </html>
  );
}

async function StoreProviders({ children }: { children: React.ReactNode }) {
  const [catalogue, settings, taxonomy] = await Promise.all([readCatalogue(), readStoreSettings(), readTaxonomy()]);
  const { publicSeo: _publicSeo, paymentGateways: _paymentGateways, installmentProducts: _installmentProducts, ...clientSettings } = settings;
  const open = salesOpen(settings);
  return <NotificationProvider><StoreSettingsProvider settings={clientSettings} open={open}><Providers taxonomy={taxonomy} products={catalogue.map(({ product }) => open ? product : { ...product, price: 0, oldPrice: undefined })}>{children}</Providers></StoreSettingsProvider></NotificationProvider>;
}
