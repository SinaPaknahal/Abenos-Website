"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { headerLanguages, type HeaderLanguage } from "@/content/header-language";
import translations from "@/content/site-translations.json";

const storageKey = "abnoos-header-language";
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
  const dictionary = context.language === "fa" ? null : translations[context.language] as Record<string, string>;
  const t = useCallback(function translate<T>(value: T, ...values: unknown[]): T {
    if (typeof value !== "string") return value;
    const message = dictionary?.[value] ?? value;
    return (values.length ? message.replace(/\{\{(\d+)\}\}/g, (_, index) => String(values[Number(index)] ?? "")) : message) as T;
  }, [dictionary]);
  return { ...context, t };
}
