"use client";
/**
 * Site-wide overlays: inquiry (quotation / technical info / consultation),
 * search, and toasts. Exposed through useSiteUI().
 *
 * NOTE: There is no backend yet. The inquiry form validates and shows a
 * realistic success state, but nothing is sent anywhere. Connect `submitInquiry`
 * to an API route / CRM when available.
 */
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { products, categories, getCategory } from "@/content/products";
import { solutions, nav as navItems } from "@/content/site";
import { normalizeFa, faDigits } from "@/lib/format";
import { useNav } from "@/lib/nav";
import { Icon } from "./ui";

export type InquiryKind = "quote" | "tech" | "consult";
const kindLabel: Record<InquiryKind, string> = {
  quote: "استعلام قیمت",
  tech: "دریافت اطلاعات فنی",
  consult: "مشاوره و طراحی",
};

type UI = {
  openInquiry: (opts?: { product?: string; kind?: InquiryKind }) => void;
  openSearch: () => void;
  toast: (msg: string) => void;
};
const UIContext = createContext<UI>({ openInquiry: () => {}, openSearch: () => {}, toast: () => {} });
export const useSiteUI = () => useContext(UIContext);

export function SiteUIProvider({ children }: { children: ReactNode }) {
  const [inquiry, setInquiry] = useState<null | { product?: string; kind: InquiryKind }>(null);
  const [search, setSearch] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number>(0);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
      {inquiry && <InquiryDialog initial={inquiry} onClose={() => setInquiry(null)} />}
      {search && <SearchDialog onClose={() => setSearch(false)} />}
      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
        </div>
      )}
    </UIContext.Provider>
  );
}

/* ---------------------------------------------------------------- dialog shell */
function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const root = ref.current;
    const first = root?.querySelector<HTMLElement>("[data-autofocus], input, button, select, textarea");
    first?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && root) {
        const f = Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea")).filter(
          (el) => el.offsetParent !== null
        );
        if (!f.length) return;
        const [a, b] = [f[0], f[f.length - 1]];
        if (e.shiftKey && document.activeElement === a) (e.preventDefault(), b.focus());
        else if (!e.shiftKey && document.activeElement === b) (e.preventDefault(), a.focus());
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [onClose]);
  return ref;
}

/* ---------------------------------------------------------------- inquiry */
type Form = { name: string; company: string; phone: string; email: string; product: string; kind: InquiryKind; capacity: string; message: string };

const toLatinDigits = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

function validate(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "نام و نام خانوادگی را وارد کنید.";
  const phone = toLatinDigits(f.phone).replace(/[\s-]/g, "");
  if (!/^(\+98|0098|0)?9\d{9}$/.test(phone) && !/^0\d{10}$/.test(phone)) e.phone = "شماره موبایل یا تلفن ثابت معتبر نیست؛ مثال: ۰۹۱۲۱۲۳۴۵۶۷";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "قالب ایمیل درست نیست.";
  if (f.message.trim().length < 10) e.message = "کمی درباره نیاز خود بنویسید (حداقل ۱۰ نویسه).";
  return e;
}

async function submitInquiry(_f: Form): Promise<string> {
  // Placeholder for a real API call.
  await new Promise((r) => setTimeout(r, 900));
  return "ABN-" + faDigits(Math.floor(1000 + Math.random() * 9000));
}

function InquiryDialog({ initial, onClose }: { initial: { product?: string; kind: InquiryKind }; onClose: () => void }) {
  const ref = useDialog(onClose);
  const uid = useId();
  const [f, setF] = useState<Form>({
    name: "", company: "", phone: "", email: "", product: initial.product ?? "", kind: initial.kind, capacity: "", message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [ref_, setRef] = useState("");
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const id = (k: string) => `${uid}-${k}`;
  const product = products.find((p) => p.slug === f.product);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      ref.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setState("sending");
    setRef(await submitInquiry(f));
    setState("done");
  };

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={id("title")} ref={ref}>
        <div className="dialog__head">
          <div className="stack" style={{ gap: 4 }}>
            <span className="eyebrow">{kindLabel[f.kind]}</span>
            <h2 className="h-2" id={id("title")}>
              {state === "done" ? "درخواست شما ثبت شد" : product ? product.name : "گفتگو درباره پروژه شما"}
            </h2>
          </div>
          <button className="btn btn--ghost btn--icon" onClick={onClose} aria-label="بستن">
            <Icon name="close" />
          </button>
        </div>

        {state === "done" ? (
          <div className="dialog__body">
            <p className="lead">
              کد پیگیری: <strong className="num">{ref_}</strong>
            </p>
            <p className="muted">
              این نسخه نمایشی است و درخواست به سروری ارسال نشده است. پس از اتصال فرم به سامانه شرکت، کارشناسان آبنوس با
              شماره‌ای که وارد کردید تماس می‌گیرند.
            </p>
            <div className="row">
              <button className="btn btn--primary" onClick={onClose} data-autofocus>
                بازگشت به سایت
              </button>
            </div>
          </div>
        ) : (
          <form className="dialog__body" onSubmit={onSubmit} noValidate>
            <div className="field">
              <span id={id("kind")} className="field-label" style={{ fontSize: "var(--fs-sm)", fontWeight: 600 }}>
                نوع درخواست
              </span>
              <div className="seg" role="group" aria-labelledby={id("kind")}>
                {(Object.keys(kindLabel) as InquiryKind[]).map((k) => (
                  <button type="button" key={k} aria-pressed={f.kind === k} onClick={() => setF((s) => ({ ...s, kind: k }))}>
                    {kindLabel[k]}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-grid">
              <Field id={id("name")} label="نام و نام خانوادگی" error={errors.name}>
                <input id={id("name")} className="input" value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} />
              </Field>
              <Field id={id("company")} label="شرکت / سازمان" hint="اختیاری">
                <input id={id("company")} className="input" value={f.company} onChange={set("company")} autoComplete="organization" />
              </Field>
              <Field id={id("phone")} label="شماره تماس" error={errors.phone}>
                <input id={id("phone")} className="input num" dir="ltr" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder="۰۹۱۲ ۱۲۳ ۴۵۶۷" aria-invalid={!!errors.phone} />
              </Field>
              <Field id={id("email")} label="ایمیل" hint="اختیاری" error={errors.email}>
                <input id={id("email")} className="input" dir="ltr" type="email" value={f.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} />
              </Field>
              <Field id={id("product")} label="محصول مورد نظر">
                <select id={id("product")} className="input" value={f.product} onChange={set("product")}>
                  <option value="">هنوز مشخص نیست</option>
                  {categories.map((c) => (
                    <optgroup key={c.id} label={c.name}>
                      {products.filter((p) => p.category === c.id).map((p) => (
                        <option key={p.slug} value={p.slug}>{p.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>
              <Field id={id("capacity")} label="ظرفیت مورد نیاز" hint="مثلاً متر مکعب در روز؛ اختیاری">
                <input id={id("capacity")} className="input" value={f.capacity} onChange={set("capacity")} />
              </Field>
              <div className="full">
                <Field id={id("message")} label="شرح نیاز" hint="منبع آب، نوع مصرف و هر آنالیز موجود" error={errors.message}>
                  <textarea id={id("message")} className="input" value={f.message} onChange={set("message")} aria-invalid={!!errors.message} />
                </Field>
              </div>
            </div>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="ph-note">نسخه نمایشی: فرم هنوز به سامانه متصل نیست</span>
              <button className="btn btn--primary" type="submit" disabled={state === "sending"} aria-busy={state === "sending"}>
                {state === "sending" ? "در حال ثبت…" : "ثبت درخواست"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {hint && <span className="hint">({hint})</span>}
      </label>
      {children}
      {error && (
        <span className="err" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- search */
type Hit = { group: string; title: string; sub: string; to: string };

const index: Hit[] = [
  ...products.map((p) => ({ group: "محصولات", title: p.name, sub: `${getCategory(p.category).short} · ${p.latin}`, to: `/products/${p.slug}` })),
  ...categories.map((c) => ({ group: "دسته‌بندی‌ها", title: c.name, sub: c.description, to: `/products?cat=${c.id}` })),
  ...solutions.map((s) => ({ group: "راهکارها", title: s.title, sub: s.text, to: "/#solutions" })),
  ...navItems.slice(1).map((n) => ({ group: "صفحات", title: n.label, sub: "", to: n.to })),
];

function SearchDialog({ onClose }: { onClose: () => void }) {
  const ref = useDialog(onClose);
  const nav = useNav();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const hits = useMemo(() => {
    const n = normalizeFa(q);
    if (!n) return index.filter((h) => h.group === "محصولات").slice(0, 6);
    const terms = n.split(/\s+/);
    return index.filter((h) => {
      const hay = normalizeFa(`${h.title} ${h.sub}`);
      return terms.every((t) => hay.includes(t));
    }).slice(0, 12);
  }, [q]);
  useEffect(() => setSel(0), [q]);

  const go = (h: Hit) => {
    onClose();
    nav.push(h.to);
  };

  let lastGroup = "";
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog search" role="dialog" aria-modal="true" aria-label="جستجو در سایت" ref={ref}>
        <div className="search__input">
          <Icon name="search" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جستجوی محصول، تجهیزات یا راهکار…"
            aria-label="عبارت جستجو"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={hits[sel] ? `hit-${sel}` : undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") (e.preventDefault(), setSel((s) => Math.min(s + 1, hits.length - 1)));
              if (e.key === "ArrowUp") (e.preventDefault(), setSel((s) => Math.max(s - 1, 0)));
              if (e.key === "Enter" && hits[sel]) go(hits[sel]);
            }}
          />
          <button className="btn btn--ghost btn--sm" onClick={onClose}>
            بستن
          </button>
        </div>
        <div className="search__results" id="search-results" role="listbox">
          {!q && <div className="search__group">پیشنهادها</div>}
          {hits.length === 0 && <p className="search__empty">نتیجه‌ای برای «{q}» پیدا نشد. عبارت کوتاه‌تری را امتحان کنید.</p>}
          {hits.map((h, i) => {
            const head = q && h.group !== lastGroup ? <div className="search__group">{h.group}</div> : null;
            lastGroup = h.group;
            return (
              <div key={h.to + h.title}>
                {head}
                <button
                  id={`hit-${i}`}
                  role="option"
                  aria-selected={i === sel}
                  className="search__item"
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(h)}
                >
                  <Icon name={h.group === "محصولات" ? "drop" : "doc"} />
                  <span style={{ minWidth: 0 }}>
                    {h.title}
                    {h.sub && <small>{h.sub}</small>}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
