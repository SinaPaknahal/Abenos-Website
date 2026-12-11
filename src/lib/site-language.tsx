"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { headerLanguages, type HeaderLanguage } from "@/content/header-language";
import translations from "@/content/site-translations.json";

const storageKey = "abnoos-header-language";
const digitSets = { fa: "۰۱۲۳۴۵۶۷۸۹", "ar-IQ": "٠١٢٣٤٥٦٧٨٩", en: "0123456789", ru: "0123456789" };
const persian = digitSets.fa;
const arabic = digitSets["ar-IQ"];
const LanguageContext = createContext<{
  language: HeaderLanguage;
  setLanguage: (language: HeaderLanguage) => void;
}>({ language: "fa", setLanguage: () => {} });

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<HeaderLanguage>("fa");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved && Object.hasOwn(headerLanguages, saved)) updateLanguage(saved as HeaderLanguage);
    } catch { /* Storage is optional. */ }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "fa" || language === "ar-IQ" ? "rtl" : "ltr";
  }, [language]);

  const setLanguage = (next: HeaderLanguage) => {
    updateLanguage(next);
    try { localStorage.setItem(storageKey, next); } catch { /* Storage is optional. */ }
  };

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useSiteLanguage() {
  const context = useContext(LanguageContext);
  const { language } = context;
  const digits = useCallback((value: string | number) => String(value).replace(/[۰-۹٠-٩0-9]/g, (digit) => digitSets[language][persian.includes(digit) ? persian.indexOf(digit) : arabic.includes(digit) ? arabic.indexOf(digit) : Number(digit)]), [language]);
  const number = useCallback((value: number) => new Intl.NumberFormat(language).format(value), [language]);
  const dictionary = context.language === "fa" ? null : translations[context.language] as Record<string, string>;
  const t = useCallback(function translate<T>(value: T, ...values: unknown[]): T {
    if (typeof value !== "string") return value;
    const message = dictionary?.[value] ?? value;
    const localized = message.replace(/[۰-۹٠-٩]/g, digits);
    return (values.length ? localized.replace(/\{\{(\d+)\}\}/g, (_, index) => String(values[Number(index)] ?? "")) : localized) as T;
  }, [dictionary, digits]);
  return { ...context, t, digits, number };
}
