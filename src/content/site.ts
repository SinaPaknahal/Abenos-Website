import sehatLogo from "@/assets/clients/sehat.webp";
import semnanWaterLogo from "@/assets/clients/semnan-water.webp";
import azerbaijanWaterLogo from "@/assets/clients/azerbaijan-water.webp";
import danaTireLogo from "@/assets/clients/dana-tire.webp";
import sistanElectricityLogo from "@/assets/clients/sistan-electricity.webp";
import razakLogo from "@/assets/clients/razak.webp";
import zagrosKowsarLogo from "@/assets/clients/zagros-kowsar.webp";
import beheshtZahraLogo from "@/assets/clients/behesht-zahra.webp";
import ghaltakSazanLogo from "@/assets/clients/ghaltak-sazan.webp";
import zarFructoseLogo from "@/assets/clients/zar-fructose.webp";
import khorramshahrOilLogo from "@/assets/clients/khorramshahr-oil.webp";
import pfkInvestmentLogo from "@/assets/clients/pfk-investment.webp";
import nomadicAffairsLogo from "@/assets/clients/nomadic-affairs.webp";
import kharazmiLogo from "@/assets/clients/kharazmi.webp";
import tehranMetroLogo from "@/assets/clients/tehran-metro.webp";
import fokaLogo from "@/assets/clients/foka.webp";
import pharmedLogo from "@/assets/clients/pharmed.webp";
import farabiLogo from "@/assets/clients/farabi.webp";
import shirinDarouLogo from "@/assets/clients/shirin-darou.webp";
import shahdinehLogo from "@/assets/clients/shahdineh.webp";
import moghanLogo from "@/assets/clients/moghan.webp";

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
    phone: "021 44477967",
    phoneHref: "tel:+982144477967",
    email: "support@abnoos-p.com",
    address: "تهران، بلوار اشرفی اصفهانی، خیابان مخبری، پلاک ۱۰، واحد ۹",
    directionsUrl: "https://balad.ir/p/6RUY61SV9rF8ru",
    hours: "۹:۰۰ تا ۱۷:۰۰",
  },
};

// Names are from the About page. The logos are from the Abnoos homepage gallery,
// except Sistan Electricity's mark, which is from https://sbrec.co.ir/.
export const clients: { name: string; logo?: string | { src: string }; hasDecorativeRing?: boolean }[] = [
  { name: "شرکت صنعتی و بازرگانی صحت", logo: sehatLogo, hasDecorativeRing: true },
  { name: "شرکت آب و فاضلاب استان سمنان", logo: semnanWaterLogo, hasDecorativeRing: true },
  { name: "شرکت آب و فاضلاب استان آذربایجان", logo: azerbaijanWaterLogo, hasDecorativeRing: true },
  { name: "شرکت لاستیک دنا", logo: danaTireLogo, hasDecorativeRing: true },
  { name: "شهرک صنعتی رنگسازان (رازی)", logo: "/client-marks/rangsazan.jpg" },
  { name: "بیمارستان خاتم‌الانبیاء تهران", logo: "/client-marks/khatam-hospital.png" },
  { name: "برق منطقه‌ای سیستان و بلوچستان", logo: sistanElectricityLogo },
  { name: "داروسازی رازک", logo: razakLogo, hasDecorativeRing: true },
  { name: "شرکت تولید و مدیریت نیروگاه زاگرس کوثر", logo: zagrosKowsarLogo, hasDecorativeRing: true },
  { name: "سازمان بهشت زهرا", logo: beheshtZahraLogo, hasDecorativeRing: true },
  { name: "غلتک‌سازان سپاهان", logo: ghaltakSazanLogo, hasDecorativeRing: true },
  { name: "زر فروکتوز", logo: zarFructoseLogo, hasDecorativeRing: true },
  { name: "شرکت روغن‌کشی خرمشهر", logo: khorramshahrOilLogo, hasDecorativeRing: true },
  { name: "شرکت سرمایه‌گذاری PFK", logo: pfkInvestmentLogo, hasDecorativeRing: true },
  { name: "سازمان امور عشایر ایران", logo: nomadicAffairsLogo, hasDecorativeRing: true },
  { name: "داروسازی خوارزمی", logo: kharazmiLogo, hasDecorativeRing: true },
  { name: "شرکت بهره‌برداری راه‌آهن شهری تهران و حومه", logo: tehranMetroLogo, hasDecorativeRing: true },
  { name: "شرکت کشت و دامداری فکا", logo: fokaLogo, hasDecorativeRing: true },
  { name: "صنایع پزشکی فارمد", logo: pharmedLogo, hasDecorativeRing: true },
  { name: "داروسازی فارابی", logo: farabiLogo, hasDecorativeRing: true },
  { name: "شرکت شیرین دارو", logo: shirinDarouLogo, hasDecorativeRing: true },
  { name: "پالایشگاه فرآوری غلات شهدینه", logo: shahdinehLogo, hasDecorativeRing: true },
  { name: "شرکت کشت و صنعت و دامپروری مغان", logo: moghanLogo, hasDecorativeRing: true },
];

export type NavItem = { label: string; to: string };

export const nav: NavItem[] = [
  { label: "خانه", to: "/" },
  { label: "فروشگاه", to: "/products" },
  { label: "درباره ما", to: "/about" },
  { label: "افتخارات", to: "/projects#honors" },
  { label: "پروژه‌ها", to: "/projects" },
  { label: "مجله آبنوس", to: "/journal" },
  { label: "خدمات", to: "/about#services" },
  { label: "تماس با ما", to: "/contact" },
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
    text: "تصفیه متناسب با کیفیت آب مورد نیاز خط تولید و شست‌وشو.",
  },
  {
    key: "boiler",
    title: "آب تغذیه بویلر و برج خنک‌کن",
    text: "کاهش سختی و املاح آب برای کنترل رسوب تجهیزات حرارتی.",
  },
  {
    key: "desal",
    title: "شیرین‌سازی آب دریا و لب‌شور",
    text: "انتخاب ممبران و فشار کاری متناسب با شوری آب ورودی.",
  },
  {
    key: "drinking",
    title: "آب آشامیدنی مجتمع‌ها",
    text: "تصفیه و ذخیره‌سازی آب بر اساس مصرف روزانه و ساعات اوج.",
  },
  {
    key: "service",
    title: "نگهداری و نوسازی",
    text: "بررسی عملکرد، شست‌وشوی ممبران و تعویض قطعات فرسوده.",
  },
];

// Adapted from the official FAQ and industrial water-treatment guide.
// Topics follow the published FAQ: https://abnoos-p.com/faqs-page/
export const companyFaqs = [
  {
    question: "آبنوس پالایش در چه زمینه‌ای فعالیت می‌کند؟",
    answer: "آبنوس پالایش سیستم‌های تصفیه آب و فاضلاب را طراحی، تولید و نصب می‌کند. تیم شرکت برای هر پروژه، تجهیزات را بر اساس شرایط آب، نیاز فنی و هزینه انتخاب می‌کند.",
  },
  {
    question: "خدمات آبنوس برای اجرای پروژه چه مراحلی را پوشش می‌دهد؟",
    answer: "خدمات از مشاوره، طراحی و تهیهٔ پیشنهاد فنی شروع می‌شود و تا راه‌اندازی و دورهٔ بهره‌برداری ادامه دارد. گارانتی، پشتیبانی و تأمین قطعات نیز از خدمات شرکت‌اند.",
  },
  {
    question: "آبنوس پالایش چه رویکردی در ارائهٔ خدمات دارد؟",
    answer: "شرکت از طریق نمایندگان فروش در سراسر کشور خدمات ارائه می‌دهد و در صنایعی مانند غذا، نساجی، دارو، کشاورزی و دامداری پروژه اجرا کرده است.",
  },
  {
    question: "آبنوس پالایش چه پروژه‌هایی اجرا کرده است؟",
    answer: "تولید آب آشامیدنی در نهبندان، پروژه‌های آب و فاضلاب سمنان و آذربایجان و طرح ساخت، مالکیت و بهره‌برداری در شهرک صنعتی رازی از نمونه‌های اعلام‌شده‌اند. بیمارستان خاتم‌الانبیاء تهران و برق منطقه‌ای سیستان و بلوچستان نیز در این فهرست‌اند.",
  },
  {
    question: "آبنوس پالایش از چه سالی فعالیت می‌کند؟",
    answer: "فعالیت مجموعه در سال ۱۳۸۲ با نام «کارا صنعت هامون» آغاز شد و در سال ۱۳۸۸ نام آن به «آبنوس پالایش» تغییر کرد.",
  },
  {
    question: "بعد از راه‌اندازی دستگاه چه خدماتی ارائه می‌شود؟",
    answer: "آموزش کار با تجهیزات همراه نصب و راه‌اندازی ارائه می‌شود. خدمات بعدی شامل تأمین قطعات، سرویس دوره‌ای، ارتقا، عیب‌یابی و تعمیر دستگاه است.",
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

/** Project names are published by Abnoos Palayesh. */
export const projects = [
  { name: "شرکت صنعتی و بازرگانی صحت", description: "طراحی، ساخت و نصب سیستم تصفیه آب صنعتی به روش اسمز معکوس." },
  { name: "آب آشامیدنی نهبندان", description: "سرمایه‌گذاری در تولید آب آشامیدنی در خراسان جنوبی." },
  { name: "شهرک صنعتی رازی", description: "پروژه‌ی اجراشده در قالب ساخت، مالکیت و بهره‌برداری (B.O.O)." },
];

export const honors = [
  { title: "ISO 9001 · 2015–2018", image: "/honors/002%20%281%29.jpg" },
  { title: "ISO 14001 · 2015–2018", image: "/honors/003%20%281%29.jpg" },
  { title: "OHSAS 18001 · 2015–2018", image: "/honors/004%20%281%29.jpg" },
  { title: "HSE-MS · LL-C", image: "/honors/005%20%281%29.jpg" },
  { title: "سوابق همکاری", image: "/honors/001.jpg" },
  { title: "سوابق همکاری", image: "/honors/002.jpg" },
  { title: "سوابق همکاری", image: "/honors/003.jpg" },
  { title: "سوابق همکاری", image: "/honors/004.jpg" },
  { title: "سوابق همکاری", image: "/honors/005.jpg" },
  { title: "تقدیرنامه", image: "/honors/006.jpg" },
  { title: "سوابق همکاری", image: "/honors/007.jpg" },
];

export const placeholders = {
  certificates: "[گواهینامه‌ها و استانداردها — پس از تأیید شرکت درج شود]",
  stats: "[آمار پروژه‌ها و سابقه — پس از تأیید شرکت درج شود]",
};
