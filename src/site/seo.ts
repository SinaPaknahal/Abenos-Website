export const seoPages = [
  { path: "/", title: "مهندسی تصفیه و شیرین‌سازی آب صنعتی" },
  { path: "/products/", title: "فروشگاه" },
  { path: "/about/", title: "درباره ما" },
  { path: "/projects/", title: "پروژه‌ها" },
  { path: "/contact/", title: "تماس با ما" },
  { path: "/journal/", title: "مجله آبنوس" },
] as const;

export const siteDescription = "آبنوس؛ سیستم‌های تصفیه آب، آب‌شیرین‌کن‌های اسمز معکوس (RO) و تجهیزات صنعتی وابسته برای صنایع، مجتمع‌ها و تأسیسات ساحلی.";
export type SeoFields = { intro?: string; aboutLead?: string; aboutDetails?: string; title?: string; description?: string; canonical?: string; noindex?: boolean; socialTitle?: string; socialDescription?: string };

export function parseSeoOptions(form: FormData, includeAdvanced = false): Omit<SeoFields, "title" | "description"> | null {
  const canonical = includeAdvanced ? String(form.get("canonical") ?? "").trim() : "";
  const socialTitle = String(form.get("socialTitle") ?? "").trim();
  const socialDescription = String(form.get("socialDescription") ?? "").trim();
  if (canonical && (canonical.length > 300 || !/^\/(?!\/)[a-zA-Z0-9_/%-]*$/.test(canonical) || canonical.includes("..") || /%(?![0-9a-f]{2})/i.test(canonical))) return null;
  if (socialTitle.length > 100 || socialDescription.length > 240) return null;
  return { socialTitle, socialDescription, ...(includeAdvanced ? { canonical, noindex: form.get("noindex") === "on" } : {}) };
}
