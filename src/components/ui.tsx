
"use client";

import { useSiteLanguage } from "@/lib/site-language";
import type { ReactNode, SVGProps } from "react";

type IconName =
  | "search" | "arrow" | "close" | "menu" | "plus" | "check" | "drop" | "doc"
  | "phone" | "mail" | "pin" | "layers" | "swatch" | "chevron" | "rotate" | "clock" | "paperclip"
  | "cart" | "user" | "minus" | "trash" | "filter" | "truck" | "shield" | "lock" | "box" | "logout" | "sort" | "eye" | "eyeOff" | "edit";

const paths: Record<IconName, ReactNode> = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  // RTL "forward" arrow points left
  arrow: <path d="M19 12H5m6-6-6 6 6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  drop: <path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Z" />,
  doc: <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" /><path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5" /></>,
  paperclip: <path d="m8 13 6.5-6.5a2.1 2.1 0 0 1 3 3l-8 8a3.6 3.6 0 0 1-5.1-5.1l8.4-8.4a5 5 0 0 1 7.1 7.1l-9 9" />,
  phone: <path d="M6.5 3.5h3l1.5 4-2 1.2a11 11 0 0 0 6.3 6.3l1.2-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" />,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="m4 7 8 6 8-6" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>,
  layers: <><path d="m12 4 8.5 4.5L12 13 3.5 8.5 12 4Z" /><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5" /></>,
  swatch: <><circle cx="8" cy="9" r="3.5" /><circle cx="16" cy="9" r="3.5" /><circle cx="12" cy="16" r="3.5" /></>,
  chevron: <path d="m15 6-6 6 6 6" />,
  rotate: <><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" /><path d="M18 3v4h-4M6 21v-4h4" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  cart: <><path d="M3.5 4.5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.4-1.1L20.5 8H6.6" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></>,
  user: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" /></>,
  minus: <path d="M5 12h14" />,
  trash: <><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9l1-12.5" /><path d="M10 11v5.5M14 11v5.5" /></>,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  truck: <><path d="M3.5 6.5h10v10h-10ZM13.5 10h4l3 3v3.5h-7" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  shield: <><path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6Z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  box: <><path d="m12 3.5 8 4v9l-8 4-8-4v-9Z" /><path d="m4 7.5 8 4 8-4M12 11.5v9" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.6 3.3M6.6 7.6C4 9.3 2.5 12 2.5 12S6 18 12 18c1.6 0 3-.4 4.2-1M4 4l16 16" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  edit: <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="M13.5 6.5l4 4" /></>,
  logout: <><path d="M14 4.5h4.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H14" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  sort: <path d="M7 4.5v15m0 0-3-3m3 3 3-3M17 19.5v-15m0 0-3 3m3-3 3 3" />,
};

export function Icon({ name, size = 18, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  const { t } = useSiteLanguage();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {t(paths[name])}
    </svg>
  );
}

/** Logo placeholder: a neutral mark + wordmark. Replace with the official logo files. */
export function Logo({ compact = false, fullName = false }: { compact?: boolean; fullName?: boolean }) {
  const { t } = useSiteLanguage();
  return (
    <span className="logo" title={t("جای لوگوی رسمی آبنوس")}>
      <svg className="logo__mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="9" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M20 9s-7.5 8.2-7.5 13.5a7.5 7.5 0 0 0 15 0C27.5 17.2 20 9 20 9Z" fill="currentColor" />
        <path d="M16.5 23.5a3.5 3.5 0 0 0 3.5 3.5" stroke="var(--c-surface)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span>
          <span className="logo__word">{fullName ? t("آبنوس پالایش") : t("آبنوس")}</span>
          <span className="logo__latin">{fullName ? "ABNOOS PALAYESH" : "ABNOOS"}</span>
        </span>
      )}
    </span>
  );
}

/** Intentionally empty product image slot with a fixed aspect ratio. */
export function ImagePh({ ratio = "4 / 3", label = "تصویر محصول", hint }: { ratio?: string; label?: string; hint?: string }) {
  const { t } = useSiteLanguage();
  return (
    <div className="img-ph" style={{ ["--ar" as string]: ratio }} role="img" aria-label={t("{{0}} (جای تصویر)", t(label))}>
      <span className="img-ph__label">
        <span>{t(label)}</span>
        {hint && <span className="latin">{t(hint)}</span>}
      </span>
    </div>
  );
}

/** Inline placeholder for content that must be supplied by the company. */
/**
 * Placeholder content slot. Source strings keep their "[ … ]" markers so they are easy to find in code;
 * visitors see the text without brackets, with a dashed underline marking it as content to come.
 */
export function Ph({ children }: { children: ReactNode }) {
  const { t } = useSiteLanguage();
  const text = typeof children === "string" ? children.replace(/^\s*\[\s*|\s*\]\s*$/g, "") : children;
  return (
    <em className="ph" title={t("این بخش پس از دریافت اطلاعات رسمی شرکت تکمیل می‌شود")}>
      {t(text)}
    </em>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  id,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  const { t } = useSiteLanguage();
  return (
    <header className={`section-head${action ? " section-head--split" : ""}`}>
      <div className="stack" style={{ gap: "var(--s-3)" }}>
        {eyebrow && <span className="eyebrow">{t(eyebrow)}</span>}
        <h2 className="h-1" id={id}>
          {t(title)}
        </h2>
        {lead && <p className="lead">{t(lead)}</p>}
      </div>
      {t(action)}
    </header>
  );
}
