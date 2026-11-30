import type { Metadata, Viewport } from "next";
import { studioBootScript } from "@/lib/studio";
import { Providers } from "./providers";
import "@/styles/index.css";

export const metadata: Metadata = {
  title: { default: "آبنوس | مهندسی تصفیه و شیرین‌سازی آب صنعتی", template: "%s | آبنوس" },
  description:
    "آبنوس؛ سیستم‌های تصفیه آب، آب‌شیرین‌کن‌های اسمز معکوس (RO) و تجهیزات صنعتی وابسته برای صنایع، مجتمع‌ها و تأسیسات ساحلی.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-template="immersive" data-corner="soft" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: studioBootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@200..900&family=Lalezar&family=IBM+Plex+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
