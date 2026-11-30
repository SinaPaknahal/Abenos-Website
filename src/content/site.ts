/**
 * Website copy. Kept apart from components so it can move to a CMS later.
 * Items wrapped in [ ] are placeholders that must be replaced with verified
 * company information (contact details, projects, certificates, figures).
 */

export const company = {
  name: "آبنوس",
  latin: "ABNOOS",
  tagline: "مهندسی تصفیه و شیرین‌سازی آب صنعتی",
  intro:
    "آبنوس در زمینه سیستم‌های تصفیه آب، آب‌شیرین‌کن‌های اسمز معکوس (RO) و تجهیزات صنعتی وابسته فعالیت می‌کند و برای هر پروژه، راهکاری متناسب با کیفیت آب ورودی و نیاز مصرف ارائه می‌دهد.",
  contact: {
    phone: "[شماره تماس دفتر مرکزی]",
    email: "[ایمیل رسمی شرکت]",
    address: "[نشانی دفتر مرکزی و کارخانه]",
    hours: "[ساعات کاری]",
  },
};

export type NavItem = { label: string; to: string };

export const nav: NavItem[] = [
  { label: "خانه", to: "/" },
  { label: "درباره ما", to: "/#about" },
  { label: "فروشگاه", to: "/products" },
  { label: "راهکارهای تصفیه آب", to: "/#solutions" },
  { label: "پروژه‌ها و کاربردها", to: "/#applications" },
  { label: "تماس با ما", to: "/#contact" },
];

/** Treatment train — the real order water passes through an RO plant. */
export const process = [
  {
    key: "intake",
    title: "آب ورودی",
    latin: "Raw water",
    text: "آنالیز آب چاه، شبکه یا دریا نقطه شروع طراحی است؛ شوری، سختی و کدورت، پیکربندی سیستم را تعیین می‌کنند.",
  },
  {
    key: "pre",
    title: "پیش‌تصفیه",
    latin: "Pre-treatment",
    text: "فیلتر چندلایه، کربن فعال و سختی‌گیر، ذرات، کلر و عوامل رسوب‌زا را پیش از ممبران کاهش می‌دهند.",
  },
  {
    key: "cartridge",
    title: "فیلتر کارتریج",
    latin: "Cartridge filtration",
    text: "آخرین مانع مکانیکی پیش از پمپ فشار قوی که از ممبران‌ها در برابر ذرات ریز محافظت می‌کند.",
  },
  {
    key: "ro",
    title: "اسمز معکوس",
    latin: "RO membranes",
    text: "پمپ فشار قوی آب را از ممبران‌های داخل پرشر وسل‌ها عبور می‌دهد و املاح محلول جدا می‌شوند.",
  },
  {
    key: "post",
    title: "پس‌تصفیه",
    latin: "Post-treatment",
    text: "ضدعفونی، تنظیم pH و ذخیره‌سازی، آب تولیدی را برای مصرف نهایی آماده می‌کند.",
  },
];

export const solutions = [
  {
    key: "industrial",
    title: "آب فرایند صنعتی",
    text: "تأمین آب با کیفیت پایدار برای خطوط تولید، شستشو و فرایندهای حساس به املاح.",
  },
  {
    key: "boiler",
    title: "آب تغذیه بویلر و برج خنک‌کن",
    text: "کاهش سختی و املاح برای جلوگیری از رسوب، خوردگی و توقف تجهیزات حرارتی.",
  },
  {
    key: "desal",
    title: "شیرین‌سازی آب دریا و لب‌شور",
    text: "سیستم‌های فشار بالا برای مناطق ساحلی و منابع آب شور.",
  },
  {
    key: "drinking",
    title: "آب آشامیدنی مجتمع‌ها",
    text: "دستگاه‌های نیمه‌صنعتی برای هتل‌ها، مجتمع‌ها، کارگاه‌ها و مراکز خدماتی.",
  },
  {
    key: "service",
    title: "نگهداری و نوسازی",
    text: "شستشوی ممبران، تعویض قطعات و ارتقای سیستم‌های موجود.",
  },
];

export const industries = [
  "نیروگاه و صنایع انرژی",
  "پتروشیمی و پالایشگاه",
  "صنایع غذایی و نوشیدنی",
  "داروسازی و آزمایشگاه",
  "کشاورزی و گلخانه",
  "هتل و مجتمع‌های اقامتی",
  "شهرک‌ها و کارخانه‌ها",
  "تأسیسات ساحلی و دریایی",
];

export const reasons = [
  {
    title: "طراحی بر پایه آنالیز آب",
    text: "هر سیستم برای آب ورودی و مصرف همان پروژه طراحی می‌شود، نه از روی یک نسخه آماده.",
  },
  {
    title: "پاسخگویی فنی",
    text: "پیش از خرید، درباره ظرفیت، مراحل تصفیه و هزینه بهره‌برداری گفتگو می‌کنیم.",
  },
  {
    title: "پشتیبانی پس از راه‌اندازی",
    text: "تأمین قطعات مصرفی، شستشوی ممبران و سرویس دوره‌ای برای عملکرد پایدار.",
  },
];

/** Placeholder slots — never filled with invented projects or clients. */
export const projectSlots = [
  { sector: "صنایع غذایی", label: "[عنوان پروژه]" },
  { sector: "آب‌شیرین‌کن ساحلی", label: "[عنوان پروژه]" },
  { sector: "شهرک صنعتی", label: "[عنوان پروژه]" },
];

export const placeholders = {
  certificates: "[گواهینامه‌ها و استانداردها — پس از تأیید شرکت درج شود]",
  stats: "[آمار پروژه‌ها و سابقه — پس از تأیید شرکت درج شود]",
};
