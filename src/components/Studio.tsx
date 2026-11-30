"use client";
/**
 * Design studio dock: lets the client switch templates and palettes live,
 * pick corner style, and mark a template as the chosen foundation.
 */
import { useEffect, useRef, useState } from "react";
import { palettes, type Palette } from "@/design/palettes";
import { templates, getTemplate } from "@/design/templates";
import { useStudio, type Corner } from "@/lib/studio";
import { NavLink, useNav } from "@/lib/nav";
import { useSiteUI } from "./overlays";
import { Icon } from "./ui";

export function Swatch({ p, size = 14 }: { p: Palette; size?: number }) {
  return (
    <span className="swatch" aria-hidden="true" style={{ ["--sz" as string]: `${size}px` }}>
      <i style={{ background: p.tokens.deep }} />
      <i style={{ background: p.tokens.primary }} />
      <i style={{ background: p.tokens.accent }} />
    </span>
  );
}

const TOKEN_LABELS: [keyof Palette["tokens"], string][] = [
  ["primary", "اصلی"], ["secondary", "ثانویه"], ["accent", "تأکیدی"], ["bg", "پس‌زمینه"],
  ["surface", "سطح"], ["text", "متن"], ["muted", "متن کم‌رنگ"], ["border", "خط"],
];

export function PaletteCard({ p, active, onSelect }: { p: Palette; active: boolean; onSelect: () => void }) {
  return (
    <button className="pal-card" aria-pressed={active} onClick={onSelect}>
      <span className="pal-card__chips">
        {TOKEN_LABELS.map(([k, label]) => (
          <span key={k} className="pal-chip" title={`${label}: ${p.tokens[k]}`} style={{ background: p.tokens[k] }} />
        ))}
      </span>
      <span className="pal-card__name">
        {p.name}
        {active && <Icon name="check" size={16} />}
      </span>
      <span className="pal-card__note">{p.note}</span>
    </button>
  );
}

export function CornerPicker() {
  const { corner, setCorner } = useStudio();
  const opts: [Corner, string][] = [["sharp", "تیز"], ["soft", "نرم"], ["round", "گرد"]];
  return (
    <div className="seg" role="group" aria-label="گوشه‌ها">
      {opts.map(([c, l]) => (
        <button key={c} aria-pressed={corner === c} onClick={() => setCorner(c)}>
          {l}
        </button>
      ))}
    </div>
  );
}

export function StudioDock() {
  const s = useStudio();
  const { toast } = useSiteUI();
  const { path } = useNav();
  const [panel, setPanel] = useState(false);
  const [hidden, setHidden] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const active = getTemplate(s.template);
  const pal = palettes.find((p) => p.id === s.palette) ?? palettes[0];

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(false);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".studio")) setPanel(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [panel]);

  const pickTemplate = (id: string) => {
    if (id === s.template) return;
    s.setTemplate(id);
    // only the landing page changes between templates; the store stays put
    if (path === "/") window.scrollTo({ top: 0 });
  };

  if (hidden)
    return (
      <button className="studio-fab" onClick={() => setHidden(false)} aria-label="نمایش استودیو طراحی">
        <Icon name="layers" />
      </button>
    );

  const isChosen = s.chosen === s.template;

  return (
    <div className="studio" data-open={panel || undefined}>
      {panel && (
        <div className="studio-panel" ref={panelRef} role="dialog" aria-label="سفارشی‌سازی">
          <div className="studio-panel__head">
            <div>
              <strong>سفارشی‌سازی</strong>
              <p className="muted">
                طرح فعال: <b>{active.index} · {active.name}</b>
              </p>
            </div>
            <button className="btn btn--ghost btn--icon" onClick={() => setPanel(false)} aria-label="بستن پنل">
              <Icon name="close" />
            </button>
          </div>

          <section className="studio-panel__sec">
            <h3>پالت رنگ</h3>
            <div className="pal-grid">
              {palettes.map((p) => (
                <PaletteCard key={p.id} p={p} active={p.id === s.palette} onSelect={() => s.setPalette(p.id)} />
              ))}
            </div>
          </section>

          <section className="studio-panel__sec studio-panel__row">
            <h3>گوشه‌ها</h3>
            <CornerPicker />
          </section>

          <div className="studio-panel__foot">
            <NavLink to="/templates" className="link-arrow" onClick={() => setPanel(false)}>
              مقایسه طرح‌ها <Icon name="arrow" size={16} className="arrow" />
            </NavLink>
            <button
              className={`btn btn--sm ${isChosen ? "btn--outline" : "btn--primary"}`}
              onClick={() => {
                s.choose(isChosen ? null : s.template);
                toast(isChosen ? "انتخاب لغو شد" : `«${active.name}» به‌عنوان طرح نهایی انتخاب شد`);
              }}
            >
              {isChosen ? (<><Icon name="check" size={16} /> طرح نهایی شما</>) : "انتخاب این طرح"}
            </button>
          </div>
        </div>
      )}

      <div className="studio-dock" role="toolbar" aria-label="انتخاب طرح و رنگ">
        <span className="studio-dock__label">طرح</span>
        <div className="studio-dock__tpls">
          {templates.map((t) => (
            <button
              key={t.id}
              className="num"
              aria-pressed={s.template === t.id}
              title={t.name}
              aria-label={`طرح ${t.index}: ${t.name}`}
              onClick={() => pickTemplate(t.id)}
            >
              {t.index}
              {s.chosen === t.id && <i className="dot" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <span className="studio-dock__sep" aria-hidden="true" />
        <button className="studio-dock__more" onClick={() => setPanel((v) => !v)} aria-expanded={panel} aria-label={`سفارشی‌سازی؛ پالت فعلی ${pal.name}`}>
          <Swatch p={pal} size={14} />
          <span className="label">{pal.name}</span>
          <Icon name="chevron" size={14} className="studio-dock__chev" />
        </button>
        <button className="studio-dock__hide" onClick={() => (setPanel(false), setHidden(true))} aria-label="پنهان کردن استودیو" title="پنهان کردن">
          <Icon name="close" size={16} />
        </button>
        <span className="sr-only" aria-live="polite">{`${active.name}، ${pal.name}`}</span>
      </div>
    </div>
  );
}
