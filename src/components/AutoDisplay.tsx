
import { useSiteLanguage } from "@/lib/site-language";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { faDigits } from "@/lib/format";
import { Icon } from "./ui";

export function AutoDisplay({ count, label, children }: { count: number; label: string; children: (index: number) => ReactNode }) {
  const { t } = useSiteLanguage();
  const panel = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const element = panel.current;
    if (!element || count < 2 || paused || hovered || focused || dragging || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    const sync = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden && !motion.matches) {
        timer = window.setInterval(() => setIndex(i => (i + 1) % count), 5500);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [count, paused, hovered, focused, dragging]);

  const move = (offset: number) => setIndex(i => (i + offset + count) % count);
  const endGesture = (pointerId: number) => {
    if (gesture.current?.pointerId !== pointerId) return;
    gesture.current = null;
    setDragging(false);
  };

  return (
    <div ref={panel} className="t1-auto-display" role="group" aria-label={t(label)}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setHovered(false); }}
      onFocus={() => setFocused(true)} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div
        className="t1-auto-display__view"
        data-dragging={dragging || undefined}
        onDragStart={event => event.preventDefault()}
        onPointerDown={event => {
          if (count < 2 || !event.isPrimary || event.button !== 0) return;
          gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerUp={event => {
          const start = gesture.current;
          if (!start || start.pointerId !== event.pointerId) return;
          endGesture(event.pointerId);
          const x = event.clientX - start.x;
          const y = event.clientY - start.y;
          if (Math.abs(x) < 40 || Math.abs(x) <= Math.abs(y)) return;
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
          move((x > 0) === rtl ? 1 : -1);
        }}
        onPointerCancel={event => endGesture(event.pointerId)}
        onLostPointerCapture={event => endGesture(event.pointerId)}
      >
        <div className="t1-auto-display__slide" key={index}>{children(index)}</div>
      </div>
      {count > 1 && <div className="t1-auto-display__controls">
        <button type="button" onClick={() => move(-1)} aria-label={t("قبلی")}><Icon name="chevron" size={18} className="t1-auto-display__previous" /></button>
        <span className="t1-auto-display__position" aria-hidden="true">
          {Array.from({ length: count }, (_, position) => <span key={position} data-current={position === index} />)}
        </span>
        <span className="sr-only" aria-live={paused || focused ? "polite" : "off"}>{faDigits(index + 1)}{" " + t("از") + " "}{faDigits(count)}</span>
        <button type="button" onClick={() => move(1)} aria-label={t("بعدی")}><Icon name="chevron" size={18} /></button>
        <button type="button" className="t1-auto-display__pause" onClick={() => setPaused(value => !value)} aria-label={paused ? t("ادامه نمایش") : t("مکث نمایش")}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {paused ? <path d="M5 3l8 5-8 5z" fill="currentColor" /> : <path d="M6 4v8m4-8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
          </svg>
        </button>
      </div>}
    </div>
  );
}
