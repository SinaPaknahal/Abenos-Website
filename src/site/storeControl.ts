export type StoreSettings = {
  scheduled: boolean; suspended: boolean; forceOpen?: boolean; opens: string; closes: string; days: string[];
  holidays: string[]; requireConfirmation: boolean; confirmedDate: string | null;
  paymentGateways?: Record<string, unknown>;
  installmentProducts?: { digipay?: string[]; snapppay?: string[] };
  proformaTax?: number;
  publicSeo?: Record<string, SeoFields>;
  proformaTemplate?: ProformaTemplate;
};
export const DEFAULT_PROFORMA_TAX = 10;
export const defaultSettings: StoreSettings = {
  scheduled: false, suspended: false, opens: "09:00", closes: "17:00",
  days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], holidays: [], requireConfirmation: false, confirmedDate: null,
};
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit",
  weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

// Dates marked as public holidays by the University of Tehran Calendar Center.
// The published Persian calendars for 1405 and 1406 include Gregorian equivalents.
const officialHolidays = [
  "2026-03-21", "2026-03-22", "2026-03-23", "2026-03-24", "2026-04-01", "2026-04-02", "2026-04-14",
  "2026-05-27", "2026-06-04", "2026-06-05", "2026-06-24", "2026-06-25", "2026-08-04", "2026-08-12",
  "2026-08-13", "2026-08-21", "2026-08-30", "2026-11-13", "2026-12-23", "2027-01-06", "2027-01-24",
  "2027-02-11", "2027-02-28", "2027-03-10", "2027-03-11", "2027-03-20",
  "2027-03-21", "2027-03-22", "2027-03-23", "2027-03-24", "2027-04-01", "2027-04-02", "2027-04-03",
  "2027-05-17", "2027-05-25", "2027-06-04", "2027-06-05", "2027-06-14", "2027-06-15", "2027-07-25",
  "2027-08-02", "2027-08-03", "2027-08-11", "2027-08-20", "2027-11-02", "2027-12-12", "2027-12-26",
  "2028-01-13", "2028-02-11", "2028-02-17", "2028-02-27", "2028-02-28", "2028-03-19",
];

export function isOfficialHoliday(date: string) {
  return officialHolidays.includes(date);
}

export function upcomingOfficialHolidays(date: string) {
  return officialHolidays.filter((holiday) => holiday >= date);
}
export function localTehranTime(now = new Date()) {
  const values = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]));
  return { date: values.year + "-" + values.month + "-" + values.day, weekday: values.weekday, time: values.hour + ":" + values.minute };
}
export function salesOpen(settings: StoreSettings, now = new Date()) {
  if (settings.forceOpen && !settings.suspended) return true;
  const local = localTehranTime(now);
  return local.weekday !== "Fri" && !settings.suspended && !isOfficialHoliday(local.date) && !settings.holidays.includes(local.date) &&
    (!settings.requireConfirmation || settings.confirmedDate === local.date) &&
    (!settings.scheduled || (settings.days.includes(local.weekday) && local.time >= settings.opens && local.time < settings.closes));
}
export const proformaTemplates = [
  { id: "classic", name: "سربرگ آبنوس" },
  { id: "minimal", name: "سربرگ ساده" },
  { id: "modern", name: "سربرگ مدرن" },
] as const;
export type ProformaTemplate = (typeof proformaTemplates)[number]["id"];

import type { SeoFields } from "./seo";
