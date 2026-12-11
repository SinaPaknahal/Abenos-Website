"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./ui";

type Tone = "success" | "error" | "warning" | "info" | "loading";
type Notice = { message: string; tone?: Tone; key?: string; link?: { href: string; label: string } };
type Entry = Notice & { id: string; revision: number; closing?: boolean };
type Notify = (notice: Notice) => void;

const Context = createContext<Notify>(() => {});
export const useNotification = () => useContext(Context);
const glyphs = { success: "check", error: "close", warning: "shield", info: "doc", loading: "rotate" } as const;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const revision = useRef(0);
  const timers = useRef(new Map<string, number>());
  const dismiss = useCallback((id: string) => {
    window.clearTimeout(timers.current.get(id));
    setEntries((list) => list.map((item) => item.id === id ? { ...item, closing: true } : item));
    timers.current.set(id, window.setTimeout(() => {
      setEntries((list) => list.filter((item) => item.id !== id));
      timers.current.delete(id);
    }, 170));
  }, []);
  const notify = useCallback<Notify>((notice) => {
    const id = notice.key ?? notice.message;
    const next = { ...notice, id, revision: ++revision.current };
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setEntries((list) => [next, ...list.filter((item) => item.id !== id)].slice(0, 4));
    if (notice.tone !== "loading") {
      timers.current.set(id, window.setTimeout(() => dismiss(id), notice.tone === "error" ? 7000 : 5000));
    }
  }, [dismiss]);
  useEffect(() => {
    const pending = timers.current;
    return () => { pending.forEach((timer) => window.clearTimeout(timer)); pending.clear(); };
  }, []);
  return (
    <Context.Provider value={notify}>
      {children}
      <div className="site-notifications" dir="rtl" aria-label="اعلان‌ها">
        {entries.map(({ id, revision, message, tone = "info", link, closing }) => (
          <div key={id} className="site-notification" data-tone={tone} data-closing={closing || undefined}>
            <span className="site-notification-mark"><Icon name={glyphs[tone]} size={16} aria-hidden="true" /></span>
            <span key={revision} className="site-notification-message" role={tone === "error" ? "alert" : "status"}>{message}</span>
            {tone !== "loading" && <span key={revision + "-timer"} className="site-notification-time" aria-hidden="true" />}
            {link && <a href={link.href} onClick={() => dismiss(id)}>{link.label}</a>}
            <button type="button" onClick={() => dismiss(id)} aria-label="بستن اعلان"><Icon name="close" size={16} aria-hidden="true" /></button>
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}

export function NotificationOnMount({ message, tone }: { message: string; tone: Tone }) {
  const notify = useNotification();
  useEffect(() => { notify({ message, tone }); }, [message, notify, tone]);
  return null;
}
