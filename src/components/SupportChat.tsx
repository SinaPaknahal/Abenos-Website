"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { useNotification } from "@/components/Notifications";
import { useSiteLanguage } from "@/lib/site-language";
import { chatFileBytes, chatFileLimit, chatFileTypes } from "@/site/supportChatFiles";
import "@/styles/support-chat.css";

type Message = { id: string; text: string; sender: "guest" | "staff"; time: string; attachment?: { id: string; name: string; size: number } };
type Conversation = { id: string; preview: string; guest_name: string | null; guest_phone: string | null; awaiting_reply: boolean; updated_at: string };
type Thread = { id?: string; messages: Message[]; contactRequired: boolean; name?: string; phone?: string };
const chatApi = "/api/support-chat/";
const chatTimeout = 12_000;
const time = new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" });

async function requestChat<T>(url: string, options: RequestInit = {}) {
  const controller = new AbortController();
  const parent = options.signal;
  const abort = () => controller.abort();
  if (parent?.aborted) abort();
  parent?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(abort, chatTimeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) {
      const problem = await response.json().catch(() => null);
      throw new Error(typeof problem?.reason === "string" ? problem.reason : "Chat request failed");
    }
    return await response.json() as T;
  } finally {
    clearTimeout(timer);
    parent?.removeEventListener("abort", abort);
  }
}

function ConversationThread({ id }: { id?: string }) {
  const { language, t } = useSiteLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [thread, setThread] = useState<Omit<Thread, "messages">>({ id, contactRequired: !id });
  const [contact, setContact] = useState<{ name: string; phone: string } | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [sending, setSending] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const notify = useNotification();
  const endpoint = id ? chatApi + "?staff=1&id=" + encodeURIComponent(id) : chatApi;

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const { messages: latest, ...details } = await requestChat<Thread>(endpoint, { signal: controller.signal });
        if (controller.signal.aborted || inFlight.current) return;
        setMessages((previous) => latest.length >= previous.length ? latest : previous);
        setThread((previous) => previous.id && !details.id ? previous : details);
        setState("ready");
      } catch {
        if (!controller.signal.aborted) setState("error");
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, 4000);
      }
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [endpoint]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages.length]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (inFlight.current || (!draft.trim() && !file) || thread.contactRequired && !contact) return;
    inFlight.current = true;
    setSending(true);
    try {
      const body = new FormData();
      body.set("text", draft);
      if (id) { body.set("staff", "1"); body.set("id", id); }
      if (thread.contactRequired && contact) { body.set("name", contact.name); body.set("phone", contact.phone); }
      if (file) body.set("file", file);
      const { messages: sent, id: sentId } = await requestChat<Thread>(chatApi, { method: "POST", body });
      setMessages(sent);
      setThread((previous) => ({ ...previous, id: sentId, contactRequired: false }));
      setState("ready");
      setDraft("");
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      if (reason === "contact_required") { setContact(null); setThread((previous) => ({ ...previous, contactRequired: true })); }
      const message = reason === "contact_required" ? "نام و شماره تماس معتبر وارد کنید."
        : reason === "file_size" ? "حداکثر حجم هر فایل ۲ مگابایت است."
        : reason === "file_limit" ? "ظرفیت پیوست این گفتگو تکمیل شده است."
        : reason === "file_type" ? "این نوع فایل پشتیبانی نمی‌شود."
        : "پیام ارسال نشد. کمی بعد دوباره تلاش کنید.";
      notify({ tone: "error", message: t(message) });
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  if (!id && thread.contactRequired && !contact && state !== "loading") return <form className="support-chat-contact" onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setContact({ name: String(data.get("name")).trim(), phone: String(data.get("phone")).trim() });
  }}>
    <p>{t("نام و شماره تماس شما برای پیگیری گفتگو به پشتیبان نمایش داده می‌شود.")}</p>
    <label>{t("نام")}<input name="name" autoComplete="name" minLength={2} maxLength={80} required /></label>
    <label>{t("شماره تماس")}<input name="phone" type="tel" dir="ltr" autoComplete="tel" minLength={8} maxLength={25} required /></label>
    <button type="submit">{t("ادامه به گفتگو")}</button>
    <div className="support-chat-bale">
      <a href="https://web.bale.ai/chat?uid=2048735272" target="_blank" rel="noopener noreferrer" aria-label={t("باز کردن بله")}>
        <img src="/bale-logo.svg" alt="" width={54} height={28} />
      </a>
    </div>
  </form>;

  const attachmentsFull = messages.filter((message) => message.attachment).length >= chatFileLimit;
  return <>
    {id && (thread.name || thread.phone) && <div className="support-chat-contact-summary">
      <strong>{thread.name}</strong>{thread.phone && <a href={"tel:" + thread.phone}><bdi dir="ltr">{thread.phone}</bdi></a>}
    </div>}
    <div ref={log} className="support-chat-log" role="log" aria-label={t("پیام‌های گفت‌وگو")}>
      {state === "loading" && <p>{t("در حال دریافت پیام‌ها…")}</p>}
      {state === "error" && <p>{t("اتصال گفت‌وگو برقرار نشد. دوباره در حال بررسی است.")}</p>}
      {state === "ready" && !messages.length && <p>{t("سلام! پرسشتان را بنویسید تا پشتیبان آبنوس پاسخ دهد.")}</p>}
      {messages.map((message) => <article key={message.id} className="support-chat-message" data-own={message.sender === (id ? "staff" : "guest")}>
        <small>{t(message.sender === "staff" ? "پشتیبان" : id ? "بازدیدکننده" : "شما")} · <time dateTime={message.time}>{language === "fa" ? time.format(new Date(message.time)) : new Date(message.time).toLocaleString(language, { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" })}</time></small>
        {message.text && <p dir="auto">{message.text}</p>}
        {message.attachment && thread.id && <a className="support-chat-file" download
          href={chatApi + "?id=" + thread.id + "&file=" + message.attachment.id + (id ? "&staff=1" : "")}>
          <Icon name="doc" aria-hidden="true" /><bdi>{message.attachment.name}</bdi>
        </a>}
      </article>)}
    </div>
    {(!thread.contactRequired || contact) && <form className="support-chat-form" onSubmit={send}>
      <input ref={fileInput} type="file" className="support-chat-file-input" aria-label={t("پیوست فایل")} accept={chatFileTypes} hidden onChange={(event) => {
        const next = event.target.files?.[0];
        if (!next) return;
        if (!next.size || next.size > chatFileBytes || !chatFileTypes.split(",").includes(next.name.slice(next.name.lastIndexOf(".")).toLowerCase())) {
          event.target.value = "";
          setFile(null);
          notify({ tone: "warning", message: t(next.size > chatFileBytes ? "حداکثر حجم هر فایل ۲ مگابایت است." : "این نوع فایل پشتیبانی نمی‌شود.") });
          return;
        }
        setFile(next);
      }} />
      {file && <div className="support-chat-file-choice"><bdi>{file.name}</bdi><button type="button" disabled={sending} onClick={() => {
        setFile(null); if (fileInput.current) fileInput.current.value = "";
      }}>{t("حذف پیوست")}</button></div>}
      <button type="button" className="support-chat-attach" aria-label={t("پیوست فایل")} title={t("پیوست فایل، حداکثر ۲ مگابایت")}
        disabled={sending || attachmentsFull} onClick={() => fileInput.current?.click()}><Icon name="paperclip" aria-hidden="true" /></button>
      <textarea aria-label={t("پیام")} placeholder={t("پیام شما…")} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={1} />
      <button type="submit" disabled={(!draft.trim() && !file) || sending}>{t(sending ? "در حال ارسال…" : "ارسال")}</button>
    </form>}
  </>;
}

export function StorefrontChat() {
  const { language, t } = useSiteLanguage();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = t(open ? "بستن گفتگو" : "گفت‌وگو با پشتیبانی");
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return <aside className="support-chat-widget" dir={language === "fa" || language === "ar-IQ" ? "rtl" : "ltr"}
    aria-label={t("گفت‌وگو با پشتیبانی")} onKeyDown={(event) => { if (open && event.key === "Escape") close(); }}>
    {open && <section id="support-chat-window" className="support-chat-window" aria-labelledby="support-chat-title">
      <header><strong id="support-chat-title">{t("گفت‌وگو با پشتیبانی")}</strong><button type="button" aria-label={t("بستن گفتگو")} onClick={close}><Icon name="close" aria-hidden="true" /></button></header>
      <ConversationThread />
    </section>}
    <button ref={trigger} className="support-chat-toggle" type="button" onClick={() => setOpen(!open)}
      aria-label={label} title={label} aria-expanded={open} aria-controls={open ? "support-chat-window" : undefined}>
      {open ? <Icon name="close" aria-hidden="true" /> :
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 18v-3a11 11 0 0 1 22 0v3M27 21v1a5 5 0 0 1-5 5h-3" />
          <rect x="4" y="15" width="5" height="8" rx="2" fill="currentColor" stroke="none" />
          <rect x="23" y="15" width="5" height="8" rx="2" fill="currentColor" stroke="none" />
          <path d="M12 12h8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-4l-3 3v-3h-1a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z" />
          <path d="M14 15.5h.2m3.6 0h.2" strokeWidth="2" />
        </svg>}
    </button>
  </aside>;
}

export function SupportChatDesk({ initialChat }: { initialChat?: string }) {
  const [selected, setSelected] = useState(initialChat);
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [error, setError] = useState(false);
  const [unansweredOnly, setUnansweredOnly] = useState(false);
  const awaiting = conversations?.filter(({ awaiting_reply }) => awaiting_reply) ?? [];
  const visible = unansweredOnly ? awaiting : conversations;

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const result = await requestChat<{ conversations: Conversation[] }>(chatApi + "?staff=1", { signal: controller.signal });
        setConversations(result.conversations);
        setError(false);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, 4000);
      }
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  return <section className="admin-panel support-chat-desk">
    <header className="support-inbox-header"><div className="support-inbox-heading">
      <span className="store-control-icon"><Icon name="mail" aria-hidden="true" /></span>
      <div><h2>صندوق گفت‌وگوها</h2><p>{awaiting.length.toLocaleString("fa-IR")} گفت‌وگو منتظر پاسخ</p></div>
    </div><SupportPushButton /></header>
    <div className="support-chat-columns" data-thread-open={Boolean(selected)}>
      <div className="support-inbox-pane">
        <div className="support-inbox-tabs" role="group" aria-label="وضعیت گفت‌وگو">
          <button type="button" aria-pressed={!unansweredOnly} onClick={() => setUnansweredOnly(false)}>همه</button>
          <button type="button" aria-pressed={unansweredOnly} onClick={() => setUnansweredOnly(true)}>منتظر پاسخ</button>
        </div>
        <div className="support-chat-inbox" aria-label="فهرست گفت‌وگوها">
        {error && <p role="status">دریافت گفت‌وگوها ممکن نبود.</p>}
        {!error && <>{conversations === null && <p>در حال دریافت گفت‌وگوها…</p>}
          {visible?.length === 0 && <p>{unansweredOnly ? "گفت‌وگویی منتظر پاسخ نیست." : "هنوز گفت‌وگویی شروع نشده است."}</p>}</>}
        {visible?.map((row) => <button key={row.id} type="button" aria-pressed={selected === row.id} onClick={() => setSelected(row.id)}>
          <strong data-awaiting={row.awaiting_reply}>{row.awaiting_reply ? "منتظر پاسخ" : "پاسخ داده‌شده"}</strong>
          <small>{time.format(new Date(row.updated_at))}</small>
          {row.guest_name && <span className="support-inbox-contact"><bdi>{row.guest_name}</bdi>{row.guest_phone && <bdi dir="ltr">{row.guest_phone}</bdi>}</span>}
          <span dir="auto">{row.preview}</span>
        </button>)}
        </div>
      </div>
      <section className="support-chat-thread" aria-label="متن گفت‌وگو">
        {selected ? <><header className="support-thread-header"><strong>متن گفت‌وگو</strong>
          <button type="button" className="new-product-secondary" onClick={() => setSelected(undefined)}>بازگشت به فهرست</button>
        </header><ConversationThread key={selected} id={selected} /></> : <p className="support-thread-empty">یک گفت‌وگو را برای خواندن و پاسخ دادن انتخاب کنید.</p>}
      </section>
    </div>
  </section>;
}

export function SupportPushButton() {
  const notify = useNotification();
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState("");
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.getRegistration("/admin/").then((registration) =>
        registration?.pushManager?.getSubscription()).then((subscription) =>
        setEnabled(Boolean(subscription))).catch(() => {});
    }
  }, []);

  async function toggle() {
    if (!window.isSecureContext) {
      setHelp("برای اعلان گوشی، پنل را با نشانی HTTPS باز کنید. اتصال HTTP روی شبکهٔ محلی از اعلان پشتیبانی نمی‌کند.");
      return;
    }
    const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    const installed = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    if (!enabled && appleMobile && !installed) {
      setHelp("در Safari از منوی اشتراک‌گذاری، «افزودن به صفحهٔ اصلی» را بزنید. بعد پنل را از آیکون آن باز و اعلان را فعال کنید.");
      return;
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      setHelp("این محیط از اعلان پشتیبانی نمی‌کند. پنل را در مرورگر اصلی گوشی باز کنید. در آیفون و آیپد، نسخهٔ ۱۶٫۴ یا جدیدتر لازم است.");
      return;
    }
    setHelp("");
    setBusy(true);
    let activationTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!enabled && await Notification.requestPermission() !== "granted") {
        setHelp("مجوز اعلان داده نشده است. در تنظیمات مرورگر یا گوشی، اعلان‌های پنل را مجاز کنید.");
        return;
      }
      const settings = await fetch("/api/support-push/");
      if (settings.status === 403) {
        setHelp("نشست پنل منقضی شده است. دوباره وارد پنل شوید.");
        return;
      }
      if (!settings.ok) throw new Error();
      const config = await settings.json() as { publicKey: string | null };
      if (!enabled && !config.publicKey) {
        setHelp("تنظیمات اعلان روی سرور کامل نشده است.");
        return;
      }
      await navigator.serviceWorker.register("/support-push.js", { scope: "/admin/" });
      const worker = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<never>((_, reject) => { activationTimer = setTimeout(() => reject(new Error()), chatTimeout); }),
      ]);
      const manager = worker.pushManager;
      const existing = await manager.getSubscription();
      const subscription = existing ?? (!enabled && config.publicKey
        ? await manager.subscribe({ userVisibleOnly: true, applicationServerKey: config.publicKey })
        : null);
      if (subscription) {
        const response = await fetch("/api/support-push/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...subscription.toJSON(), remove: enabled }),
        });
        if (!response.ok) {
          if (!existing) await subscription.unsubscribe();
          throw new Error();
        }
        if (enabled) await subscription.unsubscribe();
      }
      setEnabled(!enabled);
      notify({ tone: "success", message: enabled ? "اعلان این دستگاه خاموش شد." : "اعلان گفت‌وگو در این دستگاه فعال شد." });
    } catch {
      setHelp("تنظیم اعلان کامل نشد. اتصال را بررسی کنید و دوباره تلاش کنید.");
    } finally {
      clearTimeout(activationTimer);
      setBusy(false);
    }
  }

  async function testDevice() {
    setBusy(true);
    setHelp("");
    try {
      const registration = await navigator.serviceWorker.getRegistration("/admin/");
      const subscription = await registration?.pushManager.getSubscription();
      if (!subscription) {
        setEnabled(false);
        setHelp("اعلان روی این دستگاه فعال نیست. دوباره آن را فعال کنید.");
        return;
      }
      const response = await fetch("/api/support-push/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription.endpoint, test: true }),
      });
      if (response.status === 404) {
        setEnabled(false);
        setHelp("ثبت اعلان این دستگاه پیدا نشد. دوباره آن را فعال کنید.");
        return;
      }
      if (!response.ok) throw new Error();
      setHelp("اعلان آزمایشی به سرویس اعلان ارسال شد. اعلان‌های گوشی را بررسی کنید.");
    } catch {
      setHelp("ارسال اعلان آزمایشی ممکن نشد. اتصال و مجوز اعلان را بررسی کنید.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="support-push-settings">
    <div className="support-push-actions">
      <button className="new-product-secondary" type="button" disabled={busy} onClick={toggle}>
        {enabled ? "خاموش کردن اعلان" : "فعال‌کردن اعلان این دستگاه"}
      </button>
      {enabled && <button className="new-product-secondary" type="button" disabled={busy} onClick={testDevice}>آزمون اعلان</button>}
    </div>
    {busy && <p className="support-push-help" role="status">در حال ارتباط با سرویس اعلان…</p>}
    {help && <p className="support-push-help" role="status">{help}</p>}
  </div>;
}
