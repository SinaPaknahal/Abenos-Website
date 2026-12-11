"use client";
import { useId, useMemo, useRef, useState } from "react";
import DatePicker, { DateObject, type DatePickerRef } from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import persian from "react-date-object/calendars/persian";
import persianFa from "react-date-object/locales/persian_fa";
import { Icon } from "@/components/ui";
import { faDigits } from "@/lib/format";

const timePlugins = [<TimePicker key="time" hideSeconds />];
const pad = (part: number) => String(part).padStart(2, "0");

export function PersianTimePicker({ name, label, value }: { name: string; label: string; value: string }) {
  const id = useId();
  const picker = useRef<DatePickerRef>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [time, setTime] = useState(value);
  const [open, setOpen] = useState(false);
  const date = useMemo(() => {
    const [hour, minute] = time.split(":").map(Number);
    return new DateObject({ date: new Date(2020, 0, 1, hour, minute), calendar: persian, locale: persianFa, format: "HH:mm" });
  }, [time]);

  return <div className="store-time-picker" role="group" aria-labelledby={id} onKeyDown={(event) => {
    if (event.key === "Escape" && open) {
      picker.current?.closeCalendar();
      trigger.current?.focus();
    }
  }}>
    <span id={id}>{label}</span>
    <DatePicker
      ref={picker}
      value={date}
      onChange={(date) => { if (date?.isValid) setTime(pad(date.hour) + ":" + pad(date.minute)); }}
      calendar={persian}
      locale={persianFa}
      format="HH:mm"
      disableDayPicker
      plugins={timePlugins}
      containerClassName="store-time-library"
      className="store-time-popover"
      calendarPosition="bottom-right"
      offsetY={6}
      zIndex={20}
      onOpen={() => { setOpen(true); }}
      onClose={() => { setOpen(false); }}
      render={(_, openCalendar) => <button ref={trigger} type="button" className="store-time-face"
        aria-label={label + "، " + faDigits(time)} aria-expanded={open} onClick={() => open ? picker.current?.closeCalendar() : openCalendar()}>
        <Icon name="clock" aria-hidden="true" />
        <bdi dir="ltr">{faDigits(time)}</bdi>
        <Icon name="chevron" aria-hidden="true" />
      </button>}
    />
    <input type="hidden" name={name} value={time} />
  </div>;
}
