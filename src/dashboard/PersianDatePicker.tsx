"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui";

const dayMs = 86400000;
const parts = new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
const display = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "long", timeZone: "UTC" });
const digits = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

function persian(date: Date) {
  const fields = parts.formatToParts(date);
  return ["year", "month", "day"].map((key) => Number(fields.find(({ type }) => type === key)?.value));
}

function monthDays(year: number, month: number) {
  const march = Date.UTC(year + 621, 2, 18);
  let start = march;
  while (start < march + 6 * dayMs) {
    const [y, , day] = persian(new Date(start));
    if (y === year && day === 1) break;
    start += dayMs;
  }
  start += (month <= 6 ? (month - 1) * 31 : 186 + (month - 7) * 30) * dayMs;
  return Array.from({ length: 31 }, (_, index) => new Date(start + index * dayMs))
    .filter((date) => persian(date)[1] === month);
}

export function PersianDatePicker({ initial, today }: { initial?: string; today: string }) {
  const [value, setValue] = useState(initial && Number.isFinite(Date.parse(initial)) ? initial : "");
  const [year, month] = persian(new Date(value || today));
  const [cursor, setCursor] = useState(year * 12 + month - 1);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const shownYear = Math.floor(cursor / 12);
  const shownMonth = cursor % 12 + 1;
  const days = monthDays(shownYear, shownMonth);
  const offset = (days[0].getUTCDay() + 1) % 7;
  const [todayYear] = persian(new Date(today));
  const minYear = Math.min(todayYear - 5, year);
  const maxYear = Math.max(todayYear + 10, year);
  function choose(iso: string) {
    setValue(iso);
    dialog.current?.close();
  }
  return <div className="seo-date-picker">
    <input type="hidden" name="date" value={value} />
    <span className="seo-date-picker__label">تاریخ سررسید</span>
    <button ref={trigger} className="seo-date-picker__trigger" type="button" aria-haspopup="dialog" aria-expanded={open}
      aria-label={"تاریخ سررسید، " + (value ? display.format(new Date(value)) : "انتخاب تاریخ شمسی")} onClick={() => {
        setCursor(year * 12 + month - 1);
        dialog.current?.showModal();
        setOpen(true);
      }}><Icon name="clock" /><span>{value ? display.format(new Date(value)) : "انتخاب تاریخ شمسی"}</span><span aria-hidden="true">⌄</span></button>
    <dialog ref={dialog} className="seo-calendar-dialog" aria-labelledby={titleId} onClose={() => {
      setOpen(false);
      trigger.current?.focus();
    }}>
      <header><h2 id={titleId}>انتخاب سررسید</h2><button type="button" aria-label="بستن تقویم" onClick={() => dialog.current?.close()}>×</button></header>
      <div className="seo-date-picker__header">
        <button type="button" onClick={() => setCursor(cursor - 1)} disabled={cursor === minYear * 12} aria-label="ماه قبل">→</button>
        <select aria-label="ماه شمسی" value={shownMonth} onChange={(event) => setCursor(shownYear * 12 + Number(event.target.value) - 1)}>
          {months.map((label, index) => <option key={label} value={index + 1}>{label}</option>)}
        </select>
        <select aria-label="سال شمسی" value={shownYear} onChange={(event) => setCursor(Number(event.target.value) * 12 + shownMonth - 1)}>
          {Array.from({ length: maxYear - minYear + 1 }, (_, index) => minYear + index).map((option) => <option key={option} value={option}>{digits.format(option)}</option>)}
        </select>
        <button type="button" onClick={() => setCursor(cursor + 1)} disabled={cursor === maxYear * 12 + 11} aria-label="ماه بعد">←</button>
      </div>
      <div className="seo-date-picker__days">
        {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((day) => <small key={day}>{day}</small>)}
        {Array.from({ length: offset }, (_, i) => <span key={i} />)}
        {days.map((day, i) => {
          const iso = day.toISOString().slice(0, 10);
          return <button key={iso} type="button" aria-label={display.format(day)} aria-pressed={value === iso}
            aria-current={iso === today ? "date" : undefined} onClick={() => choose(iso)}>{digits.format(i + 1)}</button>;
        })}
      </div>
      <footer><button type="button" onClick={() => choose(today)}>انتخاب امروز</button>
        {value && <button type="button" onClick={() => choose("")}>پاک کردن سررسید</button>}</footer>
    </dialog>
  </div>;
}
