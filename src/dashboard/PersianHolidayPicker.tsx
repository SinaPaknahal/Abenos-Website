"use client";

import { useMemo, useRef, useState } from "react";
import DatePicker, { DateObject, type DatePickerRef } from "react-multi-date-picker";
import gregorian from "react-date-object/calendars/gregorian";
import persian from "react-date-object/calendars/persian";
import gregorianEn from "react-date-object/locales/gregorian_en";
import persianFa from "react-date-object/locales/persian_fa";
import { Icon } from "@/components/ui";

const isoFormat = "YYYY-MM-DD";

export function PersianHolidayPicker({ initialDates }: { initialDates: string[] }) {
  const [holidays, setHolidays] = useState(() => [...new Set(initialDates)].sort());
  const [open, setOpen] = useState(false);
  const picker = useRef<DatePickerRef>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dates = useMemo(() => holidays.map((date) =>
    new DateObject({ date, format: isoFormat, calendar: gregorian, locale: gregorianEn })
      .convert(persian, persianFa)
  ), [holidays]);

  return <div className="store-time-picker" role="group" aria-labelledby="store-holidays-title"
    onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        picker.current?.closeCalendar();
        trigger.current?.focus();
      }
    }}>
    <span id="store-holidays-title">تعطیلی‌های موردی</span>
    <DatePicker
      ref={picker}
      multiple
      value={dates}
      onChange={(selection) => {
        if (selection.length > 100) return false;
        setHolidays(selection.map((date) =>
          new DateObject(date).convert(gregorian, gregorianEn).format(isoFormat)
        ).sort());
      }}
      calendar={persian}
      locale={persianFa}
      format="YYYY/MM/DD"
      containerClassName="store-time-library store-holiday-library"
      className="store-time-popover"
      calendarPosition="bottom-right"
      offsetY={6}
      zIndex={20}
      onOpen={() => { setOpen(true); }}
      onClose={() => { setOpen(false); }}
      render={(_, openCalendar) => <button ref={trigger} type="button" className="store-time-face"
        aria-expanded={open} aria-describedby="store-holidays-help"
        onClick={() => open ? picker.current?.closeCalendar() : openCalendar()}>
        <Icon name="clock" aria-hidden="true" />
        انتخاب روزهای تعطیل
        <Icon name="chevron" aria-hidden="true" />
      </button>}
    />
    <small id="store-holidays-help">تعطیلی‌های اعلامی یا موردی را اینجا انتخاب کنید و تنظیمات را ذخیره کنید.</small>
    {dates.length > 0 && <ul className="store-holiday-dates">
      {dates.map((date, index) => {
        const iso = holidays[index];
        const label = date.format("YYYY/MM/DD");
        return <li key={iso}><button type="button" aria-label={`حذف تعطیلی ${label}`}
          onClick={() => {
            trigger.current?.focus();
            setHolidays((current) => current.filter((value) => value !== iso));
          }}>
          <bdi dir="ltr">{label}</bdi><span aria-hidden="true">×</span>
        </button></li>;
      })}
    </ul>}
    <input type="hidden" name="holidays" value={holidays.join("\n")} />
  </div>;
}
