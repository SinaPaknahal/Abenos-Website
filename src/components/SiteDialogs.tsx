"use client";

import { useNotification } from "./Notifications";
import { useSiteLanguage } from "@/lib/site-language";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useTaxonomy } from "@/site/taxonomy";
import { useCatalogue } from "@/site/catalogue";
import { solutions, nav as navItems } from "@/content/site";
import { normalizeFa } from "@/lib/format";
import { useNav } from "@/lib/nav";
import { Icon } from "./ui";
import type { InquiryKind } from "./overlays";

const kindLabel: Record<InquiryKind, string> = {
  quote: "استعلام قیمت",
  tech: "دریافت اطلاعات فنی",
  consult: "مشاوره و طراحی",
};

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
        const f = Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select, textarea, summary")).filter(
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

async function submitInquiry(form: Form): Promise<void> {
  const response = await fetch("/api/inquiries/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
  if (!response.ok) throw new Error("Request not saved");
}

export function InquiryDialog({ initial, onClose }: { initial: { product?: string; kind: InquiryKind }; onClose: () => void }) {
  const categories = useTaxonomy();
  const products = useCatalogue();
  const { t } = useSiteLanguage();
  const ref = useDialog(onClose);
  const notify = useNotification();
  const uid = useId();
  const extraFields = useRef<HTMLDetailsElement>(null);
  const [f, setF] = useState<Form>({
    name: "", company: "", phone: "", email: "", product: initial.product ?? "", kind: initial.kind, capacity: "", message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [state, setState] = useState<"idle" | "sending">("idle");
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const id = (k: string) => `${uid}-${k}`;
  const product = products.find((p) => p.slug === f.product);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (errs.email && extraFields.current) extraFields.current.open = true;
      requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setState("sending");
    notify({ key: "inquiry", tone: "loading", message: t("در حال بررسی درخواست…") });
    try {
      await submitInquiry(f);
      notify({ key: "inquiry", tone: "success", message: t("درخواست شما ثبت شد") });
      onClose();
    } catch {
      setState("idle");
      notify({ key: "inquiry", tone: "error", message: t("ثبت درخواست ناموفق بود.") });
    }
  };

  return (
    <div className="dialog-backdrop inquiry-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog inquiry-dialog" role="dialog" aria-modal="true" aria-labelledby={id("title")} ref={ref}>
        <div className="dialog__head inquiry-dialog__head">
          <div className="inquiry-dialog__heading">
            <span className="eyebrow">{t(kindLabel[f.kind])}</span>
            <h2 className="h-2" id={id("title")}>
              {product ? t(product.name) : t("گفتگو درباره پروژه شما")}
            </h2>
          </div>
          <button type="button" className="btn btn--ghost btn--icon inquiry-dialog__close" onClick={onClose} aria-label={t("بستن")}>
            <Icon name="close" />
          </button>
        </div>

        <form className="inquiry-dialog__form" onSubmit={onSubmit} noValidate>
          <div className="inquiry-dialog__fields">
            <div className="field">
              <span id={id("kind")} className="field-label" style={{ fontSize: "var(--fs-sm)", fontWeight: 600 }}>{t("نوع درخواست")}</span>
              <div className="seg inquiry-dialog__kinds" role="group" aria-labelledby={id("kind")}>
                {(Object.keys(kindLabel) as InquiryKind[]).map((k) => (
                  <button type="button" key={k} aria-pressed={f.kind === k} onClick={() => setF((s) => ({ ...s, kind: k }))}>
                    {t(kindLabel[k])}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-grid">
              <Field id={id("name")} label={t("نام و نام خانوادگی")} error={t(errors.name)}>
                <input id={id("name")} className="input" value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} />
              </Field>
              <Field id={id("phone")} label={t("شماره تماس")} error={t(errors.phone)}>
                <input id={id("phone")} className="input num" dir="ltr" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder="۰۹۱۲ ۱۲۳ ۴۵۶۷" aria-invalid={!!errors.phone} />
              </Field>
              <div className="full">
                <Field id={id("product")} label={t("محصول مورد نظر")}>
                  <select id={id("product")} className="input" value={f.product} onChange={set("product")}>
                    <option value="">{t("هنوز مشخص نیست")}</option>
                    {categories.map((c) => (
                      <optgroup key={c.id} label={t(c.name)}>
                        {products.filter((p) => p.category === c.id).map((p) => (
                          <option key={p.slug} value={p.slug}>{t(p.name)}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="full">
                <Field id={id("message")} label={t("شرح نیاز")} hint={t("منبع آب، نوع مصرف و هر آنالیز موجود")} error={t(errors.message)}>
                  <textarea id={id("message")} className="input" value={f.message} onChange={set("message")} aria-invalid={!!errors.message} />
                </Field>
              </div>
            </div>
            <details className="inquiry-dialog__extras" ref={extraFields}>
              <summary>{t("اطلاعات تکمیلی")}<Icon name="chevron" size={16} aria-hidden="true" /></summary>
              <div className="form-grid">
                <Field id={id("company")} label={t("شرکت / سازمان")} hint={t("اختیاری")}>
                  <input id={id("company")} className="input" value={f.company} onChange={set("company")} autoComplete="organization" />
                </Field>
                <Field id={id("email")} label={t("ایمیل")} hint={t("اختیاری")} error={t(errors.email)}>
                  <input id={id("email")} className="input" dir="ltr" type="email" value={f.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} />
                </Field>
                <Field id={id("capacity")} label={t("ظرفیت مورد نیاز")} hint={t("مثلاً متر مکعب در روز؛ اختیاری")}>
                  <input id={id("capacity")} className="input" value={f.capacity} onChange={set("capacity")} />
                </Field>
              </div>
            </details>
          </div>
          <div className="inquiry-dialog__actions">
            <button className="btn btn--primary" type="submit" disabled={state === "sending"} aria-busy={state === "sending"}>
              {state === "sending" ? t("در حال ثبت…") : t("ثبت درخواست")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  const { t } = useSiteLanguage();
  return (
    <div className="field">
      <label htmlFor={id}>
        {t(label)} {hint && <span className="hint">({t(hint)})</span>}
      </label>
      {children}
      {error && (
        <span className="err" role="alert">
          {t(error)}
        </span>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- search */
type Hit = { group: string; title: string; sub: string; to: string };

const staticHits: Hit[] = [
  ...solutions.map((s) => ({ group: "راهکارها", title: s.title, sub: s.text, to: "/about#services" })),
  ...navItems.slice(1).map((n) => ({ group: "صفحات", title: n.label, sub: "", to: n.to })),
];

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const categories = useTaxonomy();
  const products = useCatalogue();
  const { t } = useSiteLanguage();
  const ref = useDialog(onClose);
  const nav = useNav();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const hits = useMemo(() => {
    const index: Hit[] = [
      ...products.map((p) => ({ group: "محصولات", title: p.name, sub: `${categories.find(({ id }) => id === p.category)?.short ?? ""} · ${p.latin}`, to: `/products/${p.slug}` })),
      ...categories.map((c) => ({ group: "دسته‌بندی‌ها", title: c.name, sub: c.description, to: `/products?cat=${c.id}` })),
      ...staticHits,
    ];
    const n = normalizeFa(q);
    if (!n) return index.filter((h) => h.group === "محصولات").slice(0, 6);
    const terms = n.split(/\s+/);
    return index.filter((h) => {
      const hay = normalizeFa(`${t(h.title)} ${t(h.sub)} ${h.title} ${h.sub}`);
      return terms.every((t) => hay.includes(t));
    }).slice(0, 12);
  }, [q, t, categories, products]);
  useEffect(() => setSel(0), [q, t]);

  const go = (h: Hit) => {
    onClose();
    if (h.to.startsWith("https://")) window.location.assign(h.to);
    else nav.push(h.to);
  };

  let lastGroup = "";
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog search" role="dialog" aria-modal="true" aria-label={t("جستجو در سایت")} ref={ref}>
        <div className="search__input">
          <Icon name="search" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("جستجوی محصول، تجهیزات یا راهکار…")}
            aria-label={t("عبارت جستجو")}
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
          <button className="btn btn--ghost btn--sm" onClick={onClose}>{t("بستن")}</button>
        </div>
        <div className="search__results" id="search-results" role="listbox">
          {!q && <div className="search__group">{t("پیشنهادها")}</div>}
          {hits.length === 0 && <p className="search__empty">{t("نتیجه‌ای برای «")}{t(q)}{t("» پیدا نشد. عبارت کوتاه‌تری را امتحان کنید.")}</p>}
          {hits.map((h, i) => {
            const head = q && h.group !== lastGroup ? <div className="search__group">{t(h.group)}</div> : null;
            lastGroup = h.group;
            return (
              <div key={h.to + h.title}>
                {t(head)}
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
                    {t(h.title)}
                    {h.sub && <small>{t(h.sub)}</small>}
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
