/**
 * Template registry (metadata only — no React here, so it is safe to import
 * from the pre-hydration boot script and tests).
 *
 * To add a template:
 *  1. add an entry here,
 *  2. create src/templates/<id>/Home.tsx,
 *  3. register the component in src/templates/index.tsx,
 *  4. add src/styles/templates/<id>.css (scoped with [data-template="<id>"]).
 */
export type TemplateMeta = {
  id: string;
  index: string; // display index, Persian digits
  name: string;
  latin: string;
  summary: string;
  traits: string[];
  /** default palette that best presents this direction */
  defaultPalette: string;
  /** header behaviour */
  header: "overlay" | "centered" | "rail" | "editorial";
};

export const templates: TemplateMeta[] = [
  {
    id: "immersive",
    index: "۰۱",
    name: "تجربه سه‌بعدی صنعتی",
    latin: "Immersive 3D",
    summary: "سیستم RO سه‌بعدی و تعاملی در مرکز صفحه؛ برای اولین برخورد به‌یادماندنی.",
    traits: ["مدل سه‌بعدی RO", "نقاط تعاملی قطعات", "روایت مسیر آب"],
    defaultPalette: "abyss",
    header: "overlay",
  },
  {
    id: "minimal",
    index: "۰۲",
    name: "مینیمال و فاخر",
    latin: "Minimal Premium",
    summary: "فضای سفید سخاوتمند، تایپوگرافی سبک و ارائه آرام محصولات.",
    traits: ["فضای سفید", "تایپوگرافی ظریف", "محصول در مرکز توجه"],
    defaultPalette: "mineral",
    header: "centered",
  },
  {
    id: "technical",
    index: "۰۳",
    name: "فناوری صنعتی مدرن",
    latin: "Engineering Grid",
    summary: "شبکه مهندسی، دیاگرام فرایند و برگه مشخصات؛ دقیق و ساختارمند.",
    traits: ["شبکه نقشه‌کشی", "دیاگرام فرایند", "کارت‌های مشخصات فنی"],
    defaultPalette: "steel",
    header: "rail",
  },
  {
    id: "editorial",
    index: "۰۴",
    name: "روایت برند",
    latin: "Editorial Story",
    summary: "تایپوگرافی بیانگر و فصل‌بندی مجله‌ای؛ داستان آب از منبع تا مصرف.",
    traits: ["تیترهای درشت", "ترکیب‌بندی نامتقارن", "روایت فصل‌به‌فصل"],
    defaultPalette: "clear",
    header: "editorial",
  },
];

export const DEFAULT_TEMPLATE = "immersive";
export const getTemplate = (id: string | null | undefined) =>
  templates.find((t) => t.id === id) ?? templates[0];
