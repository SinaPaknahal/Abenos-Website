"use client";

import { useSiteLanguage } from "@/lib/site-language";
// The poster renders immediately while the 3D engine loads after the initial page.
import { useCallback, useEffect, useRef, useState } from "react";
import type { HotspotScreen, PartKey } from "@/three/roScene";
import { NavLink } from "@/lib/nav";
import { faDigits } from "@/lib/format";
import skidPoster from "@/assets/ro-skid-poster.webp";
import { Icon } from "./ui";

export const PART_INFO: Record<PartKey, { title: string; short: string; latin: string; text: string; product: string }> = {
  vessels: { title: "پرشر وسل و ممبران", short: "ممبران RO", latin: "Pressure vessels · RO membranes", text: "ممبران‌های اسمز معکوس داخل این محفظه‌ها، املاح محلول را از آب جدا می‌کنند.", product: "membrane-vessel" },
  pump: { title: "پمپ فشار قوی", short: "پمپ فشار قوی", latin: "High-pressure pump", text: "فشار لازم برای عبور آب از ممبران‌ها را تأمین می‌کند.", product: "hp-pump" },
  cartridge: { title: "فیلتر کارتریج", short: "فیلتر کارتریج", latin: "Cartridge filters", text: "آخرین مرحله حفاظت مکانیکی پیش از پمپ و ممبران‌ها.", product: "cartridge-housing" },
  panel: { title: "تابلو کنترل و ابزار دقیق", short: "تابلو کنترل", latin: "Control panel · HMI", text: "پایش فشار، دبی و کیفیت آب و کنترل خودکار دستگاه.", product: "industrial-ro" },
  gauges: { title: "گیج‌های فشار", short: "گیج فشار", latin: "Pressure gauges", text: "فشار را در نقاط کلیدی نشان می‌دهند تا گرفتگی و تنظیم سیستم پایش شود.", product: "industrial-ro" },
};
const ORDER: PartKey[] = ["vessels", "pump", "cartridge", "panel", "gauges"];
const posterSrc = typeof skidPoster === "string" ? skidPoster : skidPoster.src;

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim() || "#888888";
  return { accent: v("--c-accent"), secondary: v("--c-secondary"), deep: v("--c-deep"), onDeep: v("--c-on-deep") };
}

type SceneApi = { focus: (k: PartKey | null) => void; dispose: () => void };
type Mode = "poster" | "loading" | "3d" | "fallback";

export function RoHero3D() {
  const { t } = useSiteLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hotRefs = useRef<Partial<Record<PartKey, HTMLButtonElement | null>>>({});
  const hotspotPositions = useRef<HotspotScreen[]>([]);
  const api = useRef<SceneApi | null>(null);
  const [mode, setMode] = useState<Mode>("poster");
  const enabled = mode === "loading" || mode === "3d";
  const [active, setActive] = useState<PartKey | null>(null);
  const [hover, setHover] = useState<PartKey | null>(null);

  const onHotspots = useCallback((hs: HotspotScreen[]) => {
    hotspotPositions.current = hs;
    for (const h of hs) {
      const el = hotRefs.current[h.key];
      if (!el) continue;
      el.style.transform = `translate3d(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px, 0)`;
      el.dataset.front = h.front ? "1" : "0";
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    const run = async () => {
      try {
        const mod = await import("@/three/roScene");
        if (cancelled || !canvasRef.current) return;
        const nav = navigator as Navigator & { deviceMemory?: number };
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        const low = coarse || window.innerWidth < 860 || (nav.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
        api.current = mod.createRoScene(canvasRef.current, {
          colors: readColors(),
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          quality: low ? "low" : "high",
          interactive: true,
          onHotspots,
          onReady: () => !cancelled && setMode("3d"),
        });
      } catch {
        if (!cancelled) setMode("fallback");
      }
    };

    void run();
    return () => {
      cancelled = true;
      api.current?.dispose();
      api.current = null;
    };
  }, [enabled, onHotspots]);

  const select = (k: PartKey) => {
    const next = active === k ? null : k;
    setActive(next);
    api.current?.focus(next);
  };
  const close = () => {
    setActive(null);
    api.current?.focus(null);
  };
  const startScene = () => setMode((current) => current === "poster" ? "loading" : current);

  const is3d = mode === "3d";
  const info = active ? PART_INFO[active] : null;

  return (
    <div className="ro3d" data-mode={mode} data-active={active ?? undefined}>
      <div className="ro3d__stage" onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) startScene();
      }}>
        <div className="ro3d__poster" aria-hidden={is3d}>
          <img
            src={posterSrc}
            className="ro3d__render"
            alt={t("نمای سه‌بعدی دستگاه اسمز معکوس صنعتی")}
            width={720}
            height={720}
            fetchPriority="high"
            loading="eager"
          />
        </div>
        {mode === "poster" && (
          <button type="button" className="ro3d__touch-start" onClick={startScene} aria-label={t("فعال کردن مدل سه‌بعدی دستگاه")} />
        )}
        {enabled && (
          <canvas
            ref={canvasRef}
            className="ro3d__canvas"
            role="img"
            aria-label={t("مدل سه‌بعدی دستگاه اسمز معکوس صنعتی")}
          />
        )}
        {mode === "loading" && (
          <div className="ro3d__loader" role="status">
            <span className="ro3d__loader-bar" aria-hidden="true" />
            <span>{t("در حال آماده‌سازی مدل سه‌بعدی")}</span>
          </div>
        )}
        {is3d && (
          <div className="ro3d__markers">
            {ORDER.map((k, i) => (
              <button
                key={k}
                ref={(el) => {
                  hotRefs.current[k] = el;
                  const position = hotspotPositions.current.find((h) => h.key === k);
                  if (el && position) {
                    el.style.transform = `translate3d(${position.x.toFixed(1)}px, ${position.y.toFixed(1)}px, 0)`;
                    el.dataset.front = position.front ? "1" : "0";
                  }
                }}
                type="button"
                className="ro3d__marker"
                aria-pressed={active === k}
                aria-label={t(PART_INFO[k].title)}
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
          <div className="ro3d__info" role="dialog" aria-label={t(info.title)}>
            <span className="latin">{t(info.latin)}</span>
            <strong>{t(info.title)}</strong>
            <p>{t(info.text)}</p>
            <NavLink to={`/products/${info.product}`} className="ro3d__info-link">{t("مشاهده محصول") + " "}<Icon name="arrow" size={16} className="arrow" />
            </NavLink>
            <button type="button" className="ro3d__info-close" onClick={close} aria-label={t("بستن توضیح")}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="ro3d__foot">
        <ol className="ro3d__legend" aria-label={t("اجزای اصلی دستگاه")}>
          {ORDER.map((k, i) => (
            <li key={k}>
              <button
                type="button"
                aria-pressed={active === k}
                data-hover={hover === k || undefined}
                onClick={() => select(k)}
                onPointerEnter={() => setHover(k)}
                onPointerLeave={() => setHover(null)}
              >
                <span className="ro3d__legend-n num">{faDigits(i + 1)}</span>
                <span className="ro3d__legend-t">{t(PART_INFO[k].short)}</span>
              </button>
            </li>
          ))}
        </ol>
        {mode === "fallback" && <span className="ro3d__hint" role="status">{t("نمای سه‌بعدی روی این دستگاه باز نشد")}</span>}
      </div>
    </div>
  );
}
