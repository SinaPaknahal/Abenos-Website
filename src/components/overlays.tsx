"use client";

import { useNotification } from "./Notifications";
import { useSiteLanguage } from "@/lib/site-language";
/**
 * Site-wide overlays: inquiry (quotation / technical info / consultation),
 * search, and toasts. Exposed through useSiteUI().
 *
 * NOTE: There is no backend yet. The inquiry form validates and shows a
 * realistic success state, but nothing is sent anywhere. Connect `submitInquiry`
 * to an API route / CRM when available.
 */
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const loadDialogs = () => import("./SiteDialogs");
const InquiryDialog = lazy(() => loadDialogs().then(({ InquiryDialog }) => ({ default: InquiryDialog })));
const SearchDialog = lazy(() => loadDialogs().then(({ SearchDialog }) => ({ default: SearchDialog })));

export type InquiryKind = "quote" | "tech" | "consult";
type UI = {
  openInquiry: (opts?: { product?: string; kind?: InquiryKind }) => void;
  openSearch: () => void;
  toast: (msg: string) => void;
};
const UIContext = createContext<UI>({ openInquiry: () => {}, openSearch: () => {}, toast: () => {} });
export const useSiteUI = () => useContext(UIContext);

export function SiteUIProvider({ children }: { children: ReactNode }) {
  const { t } = useSiteLanguage();
  const [inquiry, setInquiry] = useState<null | { product?: string; kind: InquiryKind }>(null);
  const [search, setSearch] = useState(false);
  const notify = useNotification();
  const closeInquiry = useCallback(() => setInquiry(null), []);
  const closeSearch = useCallback(() => setSearch(false), []);

  const toast = useCallback((msg: string) => notify({ message: t(msg), tone: "info" }), [notify, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const api = useMemo<UI>(
    () => ({
      openInquiry: (o) => setInquiry({ product: o?.product, kind: o?.kind ?? "consult" }),
      openSearch: () => setSearch(true),
      toast,
    }),
    [toast]
  );

  return (
    <UIContext.Provider value={api}>
      {children}
      <Suspense>
        {inquiry && <InquiryDialog initial={inquiry} onClose={closeInquiry} />}
        {search && <SearchDialog onClose={closeSearch} />}
      </Suspense>
    </UIContext.Provider>
  );
}
