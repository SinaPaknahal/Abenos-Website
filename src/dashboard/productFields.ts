

const specifications: Record<string, readonly string[]> = {
  ro: ["ظرفیت تولید", "فشار کاری", "کیفیت آب ورودی"],
  parts: ["جنس بدنه", "اندازه اتصال", "فشار کاری"],
  chemicals: ["وزن بسته", "دوز مصرفی", "شرایط نگهداری"],
  membranes: ["قطر ممبران", "ظرفیت آب‌دهی", "درصد دفع نمک"],
  instruments: ["دامنه اندازه‌گیری", "دقت", "نوع خروجی"],
  homewater: ["ظرفیت", "تعداد مراحل", "نوع اتصال"],
};
export const specsFor = (id: string) => Object.hasOwn(specifications, id)
  ? specifications[id] : [];
export function productSlug(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
export function mediaUrl(value: string) {
  if (/^\/api\/product-images\/\?id=[a-f0-9]{64}\.(jpg|png|webp)$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    const localHttp = process.env.NODE_ENV === "development" &&
      url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return url.protocol === "https:" || localHttp ? url.href : null;
  } catch {
    return null;
  }
}
