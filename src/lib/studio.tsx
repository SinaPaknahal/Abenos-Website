"use client";
/**
 * Design studio state: active template, palette, corner style and the client's
 * chosen ("locked") template. Applied to <html> as data-attributes + CSS vars.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { applyPalette, getPalette, DEFAULT_PALETTE, palettes } from "@/design/palettes";
import { DEFAULT_TEMPLATE, getTemplate, templates } from "@/design/templates";

export type Corner = "sharp" | "soft" | "round";

export type StudioState = {
  template: string;
  palette: string;
  corner: Corner;
  chosen: string | null; // template the client selected as the foundation
};

const KEY = "abnoos.studio.v1";

export const defaultStudio: StudioState = {
  template: DEFAULT_TEMPLATE,
  palette: DEFAULT_PALETTE,
  corner: "soft",
  chosen: null,
};

export function readStudio(): StudioState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return sanitize({ ...defaultStudio, ...JSON.parse(raw) });
  } catch {}
  return defaultStudio;
}

function sanitize(s: StudioState): StudioState {
  return {
    template: getTemplate(s.template).id,
    palette: getPalette(s.palette).id,
    corner: (["sharp", "soft", "round"] as const).includes(s.corner) ? s.corner : "soft",
    chosen: s.chosen ? getTemplate(s.chosen).id : null,
  };
}

function writeStudio(s: StudioState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function applyStudio(s: StudioState, root: HTMLElement = document.documentElement) {
  root.dataset.template = s.template;
  root.dataset.corner = s.corner;
  applyPalette(root, getPalette(s.palette));
}

/**
 * Inline script for <head>: applies saved choices before first paint (no flash).
 * Mirrors applyStudio without React.
 */
export const studioBootScript = `(function(){try{var P=${JSON.stringify(
  Object.fromEntries(palettes.map((p) => [p.id, { t: p.tokens, s: p.scheme }]))
)};var d=${JSON.stringify(defaultStudio)};var s=d;try{s=Object.assign({},d,JSON.parse(localStorage.getItem("${KEY}")||"{}"))}catch(e){}var T=${JSON.stringify(templates.map((t) => t.id))};if(T.indexOf(s.template)<0)s.template=d.template;if(["sharp","soft","round"].indexOf(s.corner)<0)s.corner=d.corner;var r=document.documentElement;var p=P[s.palette]||P[d.palette];r.dataset.template=s.template;r.dataset.corner=s.corner;r.dataset.palette=P[s.palette]?s.palette:d.palette;r.dataset.scheme=p.s;r.style.colorScheme=p.s;for(var k in p.t){r.style.setProperty("--c-"+k.replace(/[A-Z]/g,function(m){return"-"+m.toLowerCase()}),p.t[k])}if(s.template!==d.template){r.dataset.booting="";setTimeout(function(){delete r.dataset.booting},1500)}}catch(e){}})();`;

type StudioApi = StudioState & {
  setTemplate: (id: string) => void;
  setPalette: (id: string) => void;
  setCorner: (c: Corner) => void;
  choose: (id: string | null) => void;
  ready: boolean;
};

const StudioContext = createContext<StudioApi | null>(null);

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio outside StudioProvider");
  return ctx;
}

/** Run a DOM-changing update inside a View Transition when the browser supports it. */
export function withTransition(update: () => void, kind = "swap") {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce) return update();
  document.documentElement.dataset.vt = kind;
  const t = doc.startViewTransition(() => flushSync(update)) as { finished?: Promise<void> };
  t.finished?.finally(() => delete document.documentElement.dataset.vt);
}

export function StudioProvider({ children }: { children: ReactNode }) {
  // Start from defaults to keep SSR and first client render identical, then load.
  const [state, setState] = useState<StudioState>(defaultStudio);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(readStudio());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyStudio(state);
    writeStudio(state);
    delete document.documentElement.dataset.booting;
    window.dispatchEvent(new CustomEvent("abnoos:palette", { detail: state.palette }));
  }, [state, ready]);

  const update = useCallback((patch: Partial<StudioState>, kind?: string) => {
    withTransition(() => setState((s) => ({ ...s, ...patch })), kind);
  }, []);

  const api = useMemo<StudioApi>(
    () => ({
      ...state,
      ready,
      setTemplate: (id) => {
        if (id === state.template) return;
        update({ template: getTemplate(id).id }, "template");
      },
      setPalette: (id) => {
        if (id === state.palette) return;
        update({ palette: getPalette(id).id }, "palette");
      },
      setCorner: (corner) => {
        if (corner === state.corner) return;
        update({ corner }, "palette");
      },
      choose: (id) => setState((s) => ({ ...s, chosen: id })),
    }),
    [state, ready, update]
  );

  return <StudioContext.Provider value={api}>{children}</StudioContext.Provider>;
}
