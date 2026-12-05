"use client";

import { useSiteLanguage } from "@/lib/site-language";
import Link from "next/link";

export default function NotFound() {
  const { t } = useSiteLanguage();
  return (
    <div className="container section">
      <h1 className="h-1">{t("صفحه پیدا نشد")}</h1>
      <p className="lead">{t("ممکن است نشانی تغییر کرده باشد.")}</p>
      <Link href="/" className="btn btn--primary" style={{ marginTop: 24 }}>{t("بازگشت به خانه")}</Link>
    </div>
  );
}
