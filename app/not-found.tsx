"use client";

import { useSiteLanguage } from "@/lib/site-language";
import { Icon } from "@/components/ui";
import Link from "next/link";

export default function NotFound() {
  const { t } = useSiteLanguage();
  return (
    <section className="not-found on-deep" aria-labelledby="not-found-title">
      <div className="container not-found__inner">
        <div className="not-found__code" dir="ltr" aria-hidden="true">
          <span>4</span>
          <span className="not-found__water"><Icon name="drop" /></span>
          <span>4</span>
        </div>
        <h1 className="h-1" id="not-found-title">{t("صفحه پیدا نشد")}</h1>
        <p>{t("ممکن است نشانی تغییر کرده باشد.")}</p>
        <div className="not-found__actions">
          <Link href="/" className="btn btn--accent">{t("بازگشت به خانه")}</Link>
          <Link href="/products/" className="btn btn--outline">{t("مشاهده فروشگاه")}</Link>
        </div>
      </div>
    </section>
  );
}
