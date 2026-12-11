"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { defaultSettings, salesOpen, type StoreSettings } from "./storeControl";
const Context = createContext<StoreSettings | null>(null);
const SalesContext = createContext(true);
export const useStoreSettings = () => useContext(Context) ?? defaultSettings;
export const useStoreSalesOpen = () => useContext(SalesContext);
export const useStoreBackend = () => useContext(Context) !== null;
export function StoreSettingsProvider({ settings, open, children }: { settings: StoreSettings; open: boolean; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const inAdmin = path === "/admin" || path.startsWith("/admin/");
  const [liveOpen, setLiveOpen] = useState(open);

  useEffect(() => {
    setLiveOpen(open);
    if (inAdmin) return;
    const controller = new AbortController();
    let checking = false;
    async function check() {
      if (document.hidden || checking) return;
      checking = true;
      if (!salesOpen(settings)) setLiveOpen(false);
      try {
        const response = await fetch("/api/sale-availability/", { signal: controller.signal, cache: "no-store" });
        if (!response.ok || controller.signal.aborted) return;
        const latest = (await response.json()).open;
        if (typeof latest !== "boolean" || controller.signal.aborted) return;
        setLiveOpen(latest);
        if (latest !== open) router.refresh();
      } catch {
        // The schedule still closes the storefront locally during a network interruption.
      } finally { checking = false; }
    }
    const timer = window.setInterval(check, 30_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [inAdmin, open, router, settings]);

  return <Context.Provider value={settings}><SalesContext.Provider value={open && liveOpen}>{children}</SalesContext.Provider></Context.Provider>;
}
