"use client";
/**
 * 3D RO hero.
 *
 * Loading sequence (no flicker, no layout shift):
 *  1. The stage has a fixed size from CSS; an SVG drawing of the skid is shown
 *     immediately as the poster, with a quiet progress line.
 *  2. three.js is imported only when the stage is on screen and the browser is idle.
 *  3. The scene is built, shaders are compiled and two frames are rendered while
 *     the canvas is still invisible.
 *  4. Only then the poster fades out and the finished model fades in, in one move.
 *     Part markers appear after the camera settles.
 * The SVG stays as the fallback without WebGL, on Save-Data, or in "نمای ساده".
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { HotspotScreen, PartKey } from "@/three/roScene";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";
import { RoSkidSvg } from "./RoSkidSvg";
import { Icon } from "./ui";

export const PART_INFO: Record<PartKey, { title: string; short: string; latin: string; text: string; product: string }> = {
  vessels: { title: "پرشر وسل و ممبران", short: "ممبران RO", latin: "Pressure vessels · RO membranes", text: "ممبران‌های اسمز معکوس داخل این محفظه‌ها، املاح محلول را از آب جدا می‌کنند.", product: "membrane-vessel" },
  pump: { title: "پمپ فشار قوی", short: "پمپ فشار قوی", latin: "High-pressure pump", text: "فشار لازم برای عبور آب از ممبران‌ها را تأمین می‌کند.", product: "hp-pump" },
  cartridge: { title: "فیلتر کارتریج", short: "فیلتر کارتریج", latin: "Cartridge filters", text: "آخرین مرحله حفاظت مکانیکی پیش از پمپ و ممبران‌ها.", product: "cartridge-housing" },
  panel: { title: "تابلو کنترل و ابزار دقیق", short: "تابلو کنترل", latin: "Control panel · HMI", text: "پایش فشار، دبی و کیفیت آب و کنترل خودکار دستگاه.", product: "industrial-ro" },
  gauges: { title: "گیج‌های فشار", short: "گیج فشار", latin: "Pressure gauges", text: "فشار را در نقاط کلیدی نشان می‌دهند تا گرفتگی و تنظیم سیستم پایش شود.", product: "industrial-ro" },
};
const ORDER: PartKey[] = ["vessels", "pump", "cartridge", "panel", "gauges"];

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim() || "#888888";
  return { accent: v("--c-accent"), secondary: v("--c-secondary"), deep: v("--c-deep"), onDeep: v("--c-on-deep") };
}

type SceneApi = { setColors: (c: ReturnType<typeof readColors>) => void; focus: (k: PartKey | null) => void; dispose: () => void };
type Mode = "poster" | "loading" | "3d" | "fallback";

export function RoHero3D() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hotRefs = useRef<Partial<Record<PartKey, HTMLButtonElement | null>>>({});
  const api = useRef<SceneApi | null>(null);
  const [mode, setMode] = useState<Mode>("poster");
  const [simple, setSimple] = useState(false);
  const [active, setActive] = useState<PartKey | null>(null);
  const [hover, setHover] = useState<PartKey | null>(null);

  const onHotspots = useCallback((hs: HotspotScreen[]) => {
    for (const h of hs) {
      const el = hotRefs.current[h.key];
      if (!el) continue;
      el.style.transform = `translate3d(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px, 0)`;
      el.dataset.front = h.front ? "1" : "0";
    }
  }, []);

  useEffect(() => {
    if (simple) return;
    let cancelled = false;
    let started = false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      setMode("fallback");
      return;
    }

    const run = async () => {
      if (started || cancelled) return;
      started = true;
      setMode("loading");
      try {
        const mod = await import("@/three/roScene");
        if (cancelled || !canvasRef.current) return;
        if (!mod.webglAvailable()) return setMode("fallback");
        const nav = navigator as Navigator & { deviceMemory?: number };
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const low = coarse || window.innerWidth < 860 || (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
        api.current = mod.createRoScene(canvasRef.current, {
          colors: readColors(),
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          quality: low ? "low" : "high",
          interactive: window.matchMedia("(pointer: fine)").matches,
          onHotspots,
          onReady: () => !cancelled && setMode("3d"),
        });
      } catch {
        if (!cancelled) setMode("fallback");
      }
    };

    // Start once the stage is on screen and the main thread is idle.
    type IdleWin = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
    const w = window as IdleWin;
    let idleHandle = 0;
    const useIdle = typeof w.requestIdleCallback === "function";
    const schedule = () => {
      if (useIdle) idleHandle = w.requestIdleCallback!(run, { timeout: 700 });
      else idleHandle = window.setTimeout(run, 60);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          schedule();
        }
      },
      { rootMargin: "200px" }
    );
    if (rootRef.current) io.observe(rootRef.current);

    const onPalette = () => requestAnimationFrame(() => api.current?.setColors(readColors()));
    window.addEventListener("abnoos:palette", onPalette);
    return () => {
      cancelled = true;
      io.disconnect();
      if (useIdle) w.cancelIdleCallback?.(idleHandle);
      else clearTimeout(idleHandle);
      window.removeEventListener("abnoos:palette", onPalette);
      api.current?.dispose();
      api.current = null;
    };
  }, [simple, onHotspots]);

  const select = (k: PartKey) => {
    const next = active === k ? null : k;
    setActive(next);
    api.current?.focus(next);
  };
  const close = () => {
    setActive(null);
    api.current?.focus(null);
  };
  const toggleSimple = () => {
    setActive(null);
    setMode(simple ? "poster" : "fallback");
    setSimple((s) => !s);
  };

  const showFallback = simple || mode === "fallback";
  const is3d = mode === "3d" && !showFallback;
  const info = active ? PART_INFO[active] : null;

  return (
    <div ref={rootRef} className="ro3d" data-mode={showFallback ? "fallback" : mode} data-active={active ?? undefined}>
      <div className="ro3d__stage">
        <div className="ro3d__poster" aria-hidden={is3d}>
          <RoSkidSvg className="ro3d__svg" />
        </div>
        {!showFallback && (
          <canvas
            ref={canvasRef}
            className="ro3d__canvas"
            role="img"
            aria-label="مدل سه‌بعدی دستگاه اسمز معکوس صنعتی"
          />
        )}
        {!showFallback && mode !== "3d" && (
          <div className="ro3d__loader" role="status">
            <span className="ro3d__loader-bar" aria-hidden="true" />
            <span>در حال آماده‌سازی مدل سه‌بعدی</span>
          </div>
        )}
        {is3d && (
          <div className="ro3d__markers">
            {ORDER.map((k, i) => (
              <button
                key={k}
                ref={(el) => {
                  hotRefs.current[k] = el;
                }}
                type="button"
                className="ro3d__marker"
                style={{ ["--i" as string]: i }}
                aria-pressed={active === k}
                aria-label={PART_INFO[k].title}
                data-hover={hover === k || undefined}
                onClick={() => select(k)}
                onPointerEnter={() => setHover(k)}
                onPointerLeave={() => setHover(null)}
              >
                <span className="num">{faDigits(i + 1)}</span>
              </button>
            ))}
          </div>
        )}
        {info && (
          <div className="ro3d__info" role="dialog" aria-label={info.title}>
            <span className="latin">{info.latin}</span>
            <strong>{info.title}</strong>
            <p>{info.text}</p>
            <NavLink to={`/products/${info.product}`} className="ro3d__info-link">
              مشاهده محصول <Icon name="arrow" size={16} className="arrow" />
            </NavLink>
            <button type="button" className="ro3d__info-close" onClick={close} aria-label="بستن توضیح">
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="ro3d__foot">
        <ol className="ro3d__legend" aria-label="اجزای اصلی دستگاه">
          {ORDER.map((k, i) => (
            <li key={k}>
              <button
                type="button"
                aria-pressed={active === k}
                disabled={!is3d}
                data-hover={hover === k || undefined}
                onClick={() => select(k)}
                onPointerEnter={() => setHover(k)}
                onPointerLeave={() => setHover(null)}
              >
                <span className="ro3d__legend-n num">{faDigits(i + 1)}</span>
                <span className="ro3d__legend-t">{PART_INFO[k].short}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="ro3d__bar">
          <span className="ro3d__hint">
            {is3d ? (
              <>
                <Icon name="rotate" size={15} /> <span className="ro3d__hint-fine">برای چرخاندن بکشید</span>
                <span className="ro3d__hint-touch">روی شماره‌ها بزنید</span>
              </>
            ) : showFallback ? (
              "نمای ساده دستگاه"
            ) : (
              " "
            )}
          </span>
          {(mode !== "fallback" || simple) && (
            <button type="button" className="ro3d__toggle" onClick={toggleSimple}>
              {simple ? "نمایش سه‌بعدی" : "نمای ساده"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
