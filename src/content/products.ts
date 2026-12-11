/**
 * Product catalogue for the store preview.
 *
 * SAMPLE DATA — for the client design-approval phase. Product types are standard
 * industrial water-treatment equipment, but prices, stock, SKUs and specification
 * values are realistic *examples*, not Abnoos' verified price list. The store shows a
 * small "sample data" note while SAMPLE_CATALOGUE is true. Replace with the company's
 * data (or a CMS / API) before launch.
 *
 * Structure: catalogue copy (baseProducts / extraProducts) + commerce data (commerce map)
 * are merged into `products`.
 */
export const SAMPLE_CATALOGUE = true;

export type CategoryId = string;
export type Subcategory = { id: string; name: string };
export type Category = { id: CategoryId; name: string; short: string; description: string; subs: Subcategory[] };

export const categories: Category[] = [
  {
    id: "ro",
    name: "تصفیه آب صنعتی",
    short: "تصفیه آب صنعتی",
    description: "دستگاه‌های تصفیه و آب‌شیرین‌کن صنعتی، نیمه‌صنعتی و پکیج‌های اسمز معکوس.",
    subs: [
      { id: "industrial", name: "دستگاه تصفیه آب صنعتی" },
      { id: "seawater", name: "آب‌شیرین‌کن صنعتی" },
      { id: "double-ro", name: "دستگاه تصفیه آب Double RO" },
      { id: "commercial", name: "دستگاه نیمه‌صنعتی" },
      { id: "packaged", name: "پکیج کانتینری" },
      { id: "disinfection", name: "ضدعفونی UV" },
      { id: "cleaning", name: "سیستم شست‌وشوی درجا (CIP)" },
    ],
  },
  {
    id: "parts",
    name: "قطعات",
    short: "قطعات",
    description: "قطعات و تجهیزات مورد استفاده در پیش‌تصفیه، ساخت و نگهداری دستگاه‌های تصفیه آب.",
    subs: [
      { id: "frp", name: "مخزن FRP" },
      { id: "media", name: "فیلتر شنی و چندلایه" },
      { id: "sand-auto", name: "شیر اتوماتیک فیلتر شنی" },
      { id: "sand-manual", name: "شیر دستی فیلتر شنی" },
      { id: "carbon", name: "فیلتر کربنی" },
      { id: "softening", name: "سختی‌گیر" },
      { id: "softener-auto", name: "شیر اتوماتیک سختی‌گیر" },
      { id: "softener-manual", name: "شیر دستی سختی‌گیر" },
      { id: "vessels", name: "پرشر وسل" },
      { id: "filtration", name: "کارتریج و هوزینگ" },
      { id: "pumps", name: "پمپ" },
      { id: "dosing", name: "پمپ و سیستم تزریق" },
      { id: "uf", name: "ممبران اولترافیلتراسیون (UF)" },
    ],
  },
  {
    id: "chemicals",
    name: "مواد شیمیایی تصفیه آب",
    short: "مواد شیمیایی",
    description: "مواد ضد رسوب، مواد شوینده ممبران و مواد مصرفی تصفیه آب.",
    subs: [
      { id: "antiscalant", name: "آنتی‌اسکالانت" },
      { id: "flocon", name: "آنتی‌اسکالانت فلوکن" },
      { id: "abnoos", name: "آنتی‌اسکالانت آبنوس پالایش" },
      { id: "genesys", name: "آنتی‌اسکالانت جنسیس" },
      { id: "activated-carbon", name: "کربن فعال" },
      { id: "jacobi", name: "کربن فعال جاکوبی" },
      { id: "acid-cleaner", name: "شوینده اسیدی ممبران" },
      { id: "alkaline-cleaner", name: "شوینده قلیایی ممبران" },
      { id: "chlorine", name: "پودر کلر" },
      { id: "smbs", name: "SMBS" },
      { id: "resin", name: "انواع رزین" },
    ],
  },
  {
    id: "membranes",
    name: "ممبرین",
    short: "ممبرین",
    description: "ممبران‌های صنعتی برای آب لب‌شور و آب دریا و دسته‌بندی بر اساس برند.",
    subs: [
      { id: "brackish", name: "ممبران آب لب‌شور" },
      { id: "seawater", name: "ممبران آب دریا" },
      { id: "filmtec", name: "ممبران فیلمتک (FilmTec)" },
      { id: "oasis", name: "ممبران اوسیس (Oasis)" },
    ],
  },
  {
    id: "instruments",
    name: "ابزار دقیق",
    short: "ابزار دقیق",
    description: "تجهیزات اندازه‌گیری و کنترل فشار، دبی و کیفیت آب.",
    subs: [
      { id: "pressure", name: "گیج فشار" },
      { id: "flow", name: "فلومتر" },
      { id: "controllers", name: "کنترلرهای تصفیه آب" },
    ],
  },
  {
    id: "homewater",
    name: "تصفیه آب خانگی",
    short: "تصفیه آب خانگی",
    description: "دستگاه‌های تصفیه آب خانگی و قطعات مصرفی آن‌ها.",
    subs: [
      { id: "systems", name: "دستگاه تصفیه آب خانگی" },
      { id: "pp", name: "فیلتر PP" },
      { id: "carbon", name: "فیلتر کربنی" },
      { id: "tanks", name: "مخزن تصفیه آب خانگی" },
      { id: "housing", name: "هوزینگ تصفیه آب خانگی" },
    ],
  },
];

export function catalogueUrl(cat?: CategoryId | null, sub?: string | null) {
  return cat ? `/products?cat=${cat}${sub ? `&sub=${sub}` : ""}` : "/products";
}

export function readCatalogueQuery(path: string, taxonomy = categories) {
  const params = new URLSearchParams(path.split("?")[1] ?? "");
  let cat = params.get("cat");
  let sub = params.get("sub");

  // Keep the catalogue links shared before the taxonomy change usable.
  if (cat === "pre") cat = "parts";
  if (cat === "post") cat = sub === "dosing" ? "parts" : "ro";
  if (cat === "parts" && sub === "membranes") [cat, sub] = ["membranes", null];
  if (cat === "parts" && sub === "instruments") [cat, sub] = ["instruments", null];
  if (cat === "parts" && sub === "chemicals") [cat, sub] = ["chemicals", "antiscalant"];

  const category = taxonomy.find((entry) => entry.id === cat);
  const subcategory = category?.subs.find((entry) => entry.id === sub);
  return { cat: category?.id ?? null, sub: subcategory?.id ?? null };
}

export type SpecRow = { label: string; unit?: string; value: string | null };

/** Which product illustration to draw until real photos exist (see components/ProductArt). */
export type Visual =
  | "skid" | "container" | "tank" | "softener" | "uv" | "dosing" | "cip" | "membrane"
  | "vessel" | "housing" | "cartridge" | "pump" | "gauge" | "flowmeter" | "controller" | "chemical";

export type Stock = "in" | "low" | "order";

type BaseProduct = {
  slug: string;
  name: string;
  /** Latin technical name, shown LTR */
  latin: string;
  category: CategoryId;
  summary: string;
  description: string[];
  features: string[];
  applications: string[];
  specs: SpecRow[];
  related: string[];
  featured?: boolean;
};

type Commerce = {
  sku: string;
  sub: string;
  /** price in Toman (sample) */
  price: number;
  /** true = "starting from" (configured-to-order systems) */
  priceFrom?: boolean;
  oldPrice?: number;
  stock: Stock;
  /** shown under the price, e.g. build time */
  lead?: string;
  unit?: string;
  warranty?: string;
  visual: Visual;
  /** sample spec values; replace with datasheet values */
  specs?: SpecRow[];
  /** real photo URLs, when available — the illustration is used otherwise */
  images?: string[];
  imageAlt?: Record<string, string>;
  /** catalogue order for "newest" sort (higher = newer) */
  added: number;
};

export type Product = BaseProduct & Commerce & { availableQuantity?: number; sourceUrl?: string };

const roSpecs = (): SpecRow[] => [
  { label: "ظرفیت تولید", unit: "m³/day", value: null },
  { label: "TDS آب ورودی", unit: "ppm", value: null },
  { label: "درصد ریجکشن نمک", unit: "%", value: null },
  { label: "تعداد و نوع ممبران", value: null },
  { label: "جنس شاسی", value: null },
  { label: "توان الکتریکی", unit: "kW", value: null },
  { label: "ابعاد تقریبی", unit: "mm", value: null },
];

const vesselSpecs = (): SpecRow[] => [
  { label: "دبی عبوری", unit: "m³/h", value: null },
  { label: "قطر مخزن", unit: "inch", value: null },
  { label: "جنس مخزن", value: null },
  { label: "فشار کاری", unit: "bar", value: null },
  { label: "نوع شیر کنترل", value: null },
];

const baseProducts: BaseProduct[] = [
  {
    slug: "industrial-ro",
    name: "دستگاه آب‌شیرین‌کن صنعتی",
    latin: "Industrial Reverse Osmosis System",
    category: "ro",
    featured: true,
    summary: "سیستم اسمز معکوس روی شاسی یکپارچه برای تولید پیوسته آب با کیفیت بالا در واحدهای صنعتی.",
    description: [
      "در فرایند اسمز معکوس، آب با فشار از ممبران‌های نیمه‌تراوا عبور داده می‌شود تا بخش عمده املاح محلول، یون‌ها و آلاینده‌ها از آن جدا شود.",
      "یک دستگاه صنعتی معمولاً شامل پیش‌تصفیه، فیلتر کارتریج، پمپ فشار قوی، پرشر وسل‌ها و ممبران‌ها، ابزار دقیق و تابلوی کنترل است که روی یک اسکید مشترک نصب می‌شوند.",
      "پیکربندی نهایی هر دستگاه بر اساس آنالیز آب ورودی، کیفیت آب مورد نیاز و ظرفیت تولید تعیین می‌شود.",
    ],
    features: [
      "طراحی بر اساس آنالیز آب ورودی پروژه",
      "اسکید یکپارچه برای نصب و راه‌اندازی سریع‌تر",
      "ابزار دقیق برای پایش فشار، دبی و هدایت الکتریکی",
      "امکان افزودن سیستم شستشوی درجا (CIP)",
    ],
    applications: ["آب فرایند صنایع", "آب تغذیه بویلر", "صنایع غذایی و نوشیدنی", "شهرک‌های صنعتی"],
    specs: roSpecs(),
    related: ["cartridge-housing", "hp-pump", "membrane-vessel", "cip-system"],
  },
  {
    slug: "semi-industrial-ro",
    name: "دستگاه تصفیه آب نیمه‌صنعتی",
    latin: "Light-Commercial RO Unit",
    category: "ro",
    featured: true,
    summary: "دستگاه RO جمع‌وجور برای ظرفیت‌های متوسط؛ مناسب مجتمع‌ها، کارگاه‌ها و واحدهای خدماتی.",
    description: [
      "دستگاه‌های نیمه‌صنعتی همان منطق فرایندی سیستم‌های صنعتی را در ابعادی کوچک‌تر ارائه می‌کنند.",
      "این دستگاه‌ها برای فضاهایی طراحی می‌شوند که به آب با کیفیت پایدار نیاز دارند اما فضای نصب محدودی دارند.",
    ],
    features: ["ابعاد جمع‌وجور", "نگهداری ساده", "پیش‌تصفیه متناسب با آب ورودی", "قابلیت ارتقای ظرفیت"],
    applications: ["هتل‌ها و مجتمع‌های مسکونی", "رستوران‌ها و آشپزخانه‌های صنعتی", "کارگاه‌های تولیدی", "مراکز درمانی"],
    specs: roSpecs(),
    related: ["industrial-ro", "softener", "uv-system"],
  },
  {
    slug: "seawater-ro",
    name: "آب‌شیرین‌کن آب دریا",
    latin: "Seawater Reverse Osmosis (SWRO)",
    category: "ro",
    featured: true,
    summary: "سیستم اسمز معکوس فشار بالا برای شیرین‌سازی آب دریا و آب‌های بسیار شور.",
    description: [
      "شیرین‌سازی آب دریا به فشار کاری بالاتر، ممبران‌های مخصوص آب شور و متریال مقاوم در برابر خوردگی نیاز دارد.",
      "انتخاب صحیح آبگیر، پیش‌تصفیه و متریال لوله‌کشی نقش تعیین‌کننده‌ای در پایداری این سیستم‌ها دارد.",
    ],
    features: ["ممبران‌های مخصوص آب دریا", "متریال مقاوم در برابر خوردگی", "پیش‌تصفیه چندمرحله‌ای", "امکان پیش‌بینی بازیافت انرژی"],
    applications: ["مناطق ساحلی", "اسکله‌ها و تأسیسات دریایی", "صنایع ساحلی", "جزایر و مناطق کم‌آب"],
    specs: roSpecs(),
    related: ["multimedia-filter", "hp-pump", "dosing-system"],
  },
  {
    slug: "containerized-ro",
    name: "پکیج تصفیه آب کانتینری",
    latin: "Containerized Water Treatment Plant",
    category: "ro",
    summary: "سیستم کامل تصفیه آب درون کانتینر؛ قابل حمل و آماده بهره‌برداری در محل پروژه.",
    description: [
      "پکیج‌های کانتینری تمام مراحل تصفیه را در یک سازه قابل حمل جای می‌دهند و برای پروژه‌های موقت یا مناطق دورافتاده مناسب‌اند.",
    ],
    features: ["قابل حمل", "نصب سریع در محل", "مناسب پروژه‌های موقت", "محفظه حفاظت‌شده برای تجهیزات"],
    applications: ["کمپ‌های عملیاتی", "پروژه‌های عمرانی", "شرایط اضطراری", "مناطق دورافتاده"],
    specs: roSpecs(),
    related: ["industrial-ro", "seawater-ro"],
  },
  {
    slug: "multimedia-filter",
    name: "فیلتر شنی و چندلایه",
    latin: "Multimedia Sand Filter",
    category: "parts",
    featured: true,
    summary: "مخزن تحت فشار با لایه‌های شن و آنتراسیت برای حذف ذرات معلق و کدورت آب ورودی.",
    description: [
      "فیلترهای چندلایه با عبور آب از بستر شن، سیلیس و آنتراسیت، ذرات معلق و کدورت را پیش از رسیدن آب به مراحل بعدی کاهش می‌دهند.",
      "شستشوی معکوس دوره‌ای، بستر فیلتر را بازسازی می‌کند.",
    ],
    features: ["کاهش کدورت و ذرات معلق", "قابلیت شستشوی معکوس", "شیر کنترل دستی یا اتوماتیک"],
    applications: ["پیش‌تصفیه سیستم‌های RO", "آب چاه و آب سطحی", "آب‌های با کدورت بالا"],
    specs: vesselSpecs(),
    related: ["carbon-filter", "softener", "industrial-ro"],
  },
  {
    slug: "carbon-filter",
    name: "فیلتر کربن فعال",
    latin: "Activated Carbon Filter",
    category: "parts",
    summary: "حذف کلر آزاد، بو، طعم و برخی ترکیبات آلی برای حفاظت از ممبران‌ها.",
    description: [
      "کلر آزاد به ممبران‌های پلی‌آمیدی آسیب می‌زند. فیلتر کربن فعال پیش از سیستم RO این کلر را جذب می‌کند و بو و طعم آب را نیز بهبود می‌دهد.",
    ],
    features: ["حذف کلر آزاد", "بهبود بو و طعم", "حفاظت از ممبران"],
    applications: ["پیش‌تصفیه RO", "آب شبکه شهری", "صنایع غذایی"],
    specs: vesselSpecs(),
    related: ["multimedia-filter", "softener"],
  },
  {
    slug: "softener",
    name: "سختی‌گیر رزینی",
    latin: "Ion-Exchange Water Softener",
    category: "parts",
    featured: true,
    summary: "کاهش سختی آب با رزین تبادل یونی برای جلوگیری از رسوب در تجهیزات و ممبران‌ها.",
    description: [
      "سختی‌گیر رزینی یون‌های کلسیم و منیزیم را با یون سدیم جایگزین می‌کند و از تشکیل رسوب در بویلرها، مبدل‌ها و ممبران‌ها جلوگیری می‌کند.",
      "رزین به‌صورت دوره‌ای با محلول نمک احیا می‌شود.",
    ],
    features: ["کاهش رسوب‌گذاری", "احیای دوره‌ای با نمک", "مخزن نمک مجزا"],
    applications: ["آب تغذیه بویلر", "برج‌های خنک‌کننده", "پیش‌تصفیه RO", "رختشویخانه‌های صنعتی"],
    specs: vesselSpecs(),
    related: ["multimedia-filter", "industrial-ro"],
  },
  {
    slug: "cartridge-housing",
    name: "هوزینگ فیلتر کارتریج",
    latin: "Cartridge Filter Housing",
    category: "parts",
    featured: true,
    summary: "محفظه فیلتر کارتریج برای آخرین مرحله حفاظت مکانیکی پیش از پمپ فشار قوی.",
    description: [
      "هوزینگ‌های کارتریج معمولاً آخرین مانع مکانیکی پیش از پمپ فشار قوی و ممبران‌ها هستند و ذرات ریز باقی‌مانده را می‌گیرند.",
    ],
    features: ["تعویض آسان کارتریج", "امکان نصب گیج فشار ورودی و خروجی", "تنوع در تعداد و طول کارتریج"],
    applications: ["سیستم‌های RO", "خطوط فرایندی", "پیش‌تصفیه"],
    specs: [
      { label: "تعداد کارتریج", value: null },
      { label: "طول کارتریج", unit: "inch", value: null },
      { label: "جنس بدنه", value: null },
      { label: "حداکثر فشار کاری", unit: "bar", value: null },
      { label: "سایز اتصالات", unit: "inch", value: null },
    ],
    related: ["industrial-ro", "hp-pump"],
  },
  {
    slug: "membrane-vessel",
    name: "پرشر وسل ۸ اینچ FRP",
    latin: "8\" FRP Pressure Vessel",
    category: "parts",
    summary: "محفظه تحت فشار کامپوزیتی برای نصب ممبران‌های ۸۰۴۰ در سیستم‌های صنعتی.",
    description: [
      "ممبران قلب سیستم اسمز معکوس است. پرشر وسل‌ها ممبران‌ها را در خود نگه می‌دارند و فشار کاری را تحمل می‌کنند.",
      "انتخاب ممبران به شوری آب ورودی، دمای آب و کیفیت مورد نیاز بستگی دارد.",
    ],
    features: ["ممبران آب لب‌شور و آب دریا", "پرشر وسل در سایزهای مختلف", "مشاوره در انتخاب و جایگزینی"],
    applications: ["ساخت سیستم جدید", "تعویض ممبران", "افزایش ظرفیت"],
    specs: [
      { label: "سایز ممبران", unit: "inch", value: null },
      { label: "نوع ممبران", value: null },
      { label: "فشار طراحی پرشر وسل", unit: "psi", value: null },
      { label: "جنس پرشر وسل", value: null },
    ],
    related: ["industrial-ro", "cip-system"],
  },
  {
    slug: "hp-pump",
    name: "پمپ فشار قوی",
    latin: "High-Pressure Multistage Pump",
    category: "parts",
    summary: "پمپ طبقاتی برای تأمین فشار لازم فرایند اسمز معکوس.",
    description: [
      "پمپ فشار قوی فشار مورد نیاز برای عبور آب از ممبران‌ها را فراهم می‌کند و یکی از اصلی‌ترین مصرف‌کننده‌های انرژی سیستم است.",
    ],
    features: ["پمپ‌های طبقاتی عمودی و افقی", "قطعات استیل", "امکان کنترل با اینورتر"],
    applications: ["سیستم‌های RO", "آب‌شیرین‌کن آب دریا", "خطوط فرایندی"],
    specs: [
      { label: "دبی", unit: "m³/h", value: null },
      { label: "ارتفاع / فشار", unit: "bar", value: null },
      { label: "توان موتور", unit: "kW", value: null },
      { label: "جنس قطعات در تماس با آب", value: null },
    ],
    related: ["industrial-ro", "seawater-ro", "cartridge-housing"],
  },
  {
    slug: "dosing-system",
    name: "سیستم تزریق مواد شیمیایی",
    latin: "Chemical Dosing System",
    category: "parts",
    summary: "پمپ و مخزن دوزینگ برای تزریق آنتی‌اسکالانت، اسید یا مواد ضدعفونی‌کننده.",
    description: [
      "تزریق کنترل‌شده مواد شیمیایی مانند آنتی‌اسکالانت، از رسوب‌گذاری روی ممبران‌ها جلوگیری می‌کند و به پایداری عملکرد سیستم کمک می‌کند.",
    ],
    features: ["پمپ دوزینگ با دبی قابل تنظیم", "مخزن مواد شیمیایی", "قابلیت اتصال به تابلوی کنترل"],
    applications: ["پیش‌تصفیه RO", "تنظیم pH", "ضدعفونی"],
    specs: [
      { label: "دبی پمپ", unit: "L/h", value: null },
      { label: "حجم مخزن", unit: "L", value: null },
      { label: "فشار تزریق", unit: "bar", value: null },
    ],
    related: ["industrial-ro", "seawater-ro"],
  },
  {
    slug: "uv-system",
    name: "سیستم ضدعفونی فرابنفش",
    latin: "UV Sterilizer",
    category: "ro",
    summary: "ضدعفونی آب با پرتو فرابنفش بدون افزودن مواد شیمیایی.",
    description: [
      "پرتو فرابنفش ماده ژنتیکی میکروارگانیسم‌ها را غیرفعال می‌کند. این روش طعم و بوی آب را تغییر نمی‌دهد.",
    ],
    features: ["بدون افزودن مواد شیمیایی", "محفظه استیل", "نمایش وضعیت لامپ"],
    applications: ["آب آشامیدنی", "صنایع غذایی و دارویی", "پس‌تصفیه RO"],
    specs: [
      { label: "دبی", unit: "m³/h", value: null },
      { label: "توان لامپ", unit: "W", value: null },
      { label: "جنس محفظه", value: null },
    ],
    related: ["semi-industrial-ro", "industrial-ro"],
  },
  {
    slug: "cip-system",
    name: "سیستم شستشوی درجا",
    latin: "Clean-In-Place (CIP) Skid",
    category: "ro",
    summary: "مخزن، پمپ و فیلتر برای شستشوی شیمیایی ممبران‌ها بدون باز کردن سیستم.",
    description: [
      "با گذشت زمان روی ممبران‌ها رسوب و لایه زیستی تشکیل می‌شود. سیستم CIP امکان شستشوی شیمیایی ممبران‌ها را در محل فراهم می‌کند.",
    ],
    features: ["مخزن محلول شستشو", "پمپ و فیلتر اختصاصی", "اتصال به خطوط سیستم RO"],
    applications: ["نگهداری سیستم‌های RO", "افزایش عمر ممبران"],
    specs: [
      { label: "حجم مخزن", unit: "L", value: null },
      { label: "دبی پمپ", unit: "m³/h", value: null },
      { label: "جنس مخزن", value: null },
    ],
    related: ["industrial-ro", "membrane-vessel"],
  },
];


const extraProducts: BaseProduct[] = [
  {
    slug: "membrane-bw-8040",
    name: "ممبران اسمز معکوس ۸۰۴۰ آب لب‌شور",
    latin: "BWRO Membrane 8040",
    category: "membranes",
    featured: true,
    summary: "المان مارپیچی پلی‌آمیدی ۸ اینچ برای آب چاه و آب لب‌شور؛ پرمصرف‌ترین ممبران سیستم‌های صنعتی.",
    description: [
      "ممبران‌های ۸۰۴۰ استاندارد صنعتی سیستم‌های RO هستند و در پرشر وسل‌های ۸ اینچ، معمولاً چند المان پشت سر هم نصب می‌شوند.",
      "انتخاب بین ممبران کم‌فشار، استاندارد یا ضدگرفتگی به آنالیز آب ورودی و شرایط بهره‌برداری بستگی دارد.",
    ],
    features: ["حذف املاح بالای ۹۹٪ (در شرایط آزمون)", "مناسب آب چاه و آب لب‌شور", "سازگار با پرشر وسل‌های استاندارد ۸ اینچ"],
    applications: ["ساخت سیستم جدید", "تعویض ممبران", "افزایش ظرفیت"],
    specs: [],
    related: ["membrane-vessel", "cip-system", "antiscalant"],
  },
  {
    slug: "membrane-bw-4040",
    name: "ممبران اسمز معکوس ۴۰۴۰",
    latin: "BWRO Membrane 4040",
    category: "membranes",
    summary: "ممبران ۴ اینچ برای دستگاه‌های نیمه‌صنعتی و ظرفیت‌های کوچک تا متوسط.",
    description: ["ممبران‌های ۴۰۴۰ در دستگاه‌های نیمه‌صنعتی و پایلوت‌ها استفاده می‌شوند و جایگزینی آن‌ها ساده است."],
    features: ["مناسب دستگاه‌های نیمه‌صنعتی", "نصب و تعویض آسان", "فشار کاری پایین"],
    applications: ["دستگاه‌های نیمه‌صنعتی", "هتل‌ها و مجتمع‌ها", "آزمایشگاه‌ها"],
    specs: [],
    related: ["vessel-4040", "semi-industrial-ro"],
  },
  {
    slug: "membrane-sw-8040",
    name: "ممبران ۸۰۴۰ آب دریا",
    latin: "SWRO Membrane 8040",
    category: "membranes",
    summary: "ممبران فشار بالا با ریجکشن بسیار زیاد برای شیرین‌سازی آب دریا.",
    description: ["ممبران‌های آب دریا برای کار در فشارهای ۵۵ تا ۸۰ بار و شوری‌های بالا طراحی شده‌اند."],
    features: ["ریجکشن بسیار بالا", "مقاوم در فشار کاری بالا", "مخصوص سیستم‌های SWRO"],
    applications: ["آب‌شیرین‌کن آب دریا", "صنایع ساحلی"],
    specs: [],
    related: ["seawater-ro", "membrane-vessel"],
  },
  {
    slug: "vessel-4040",
    name: "پرشر وسل ۴ اینچ استیل",
    latin: "4\" Stainless Pressure Vessel",
    category: "parts",
    summary: "محفظه استیل برای ممبران‌های ۴۰۴۰ در دستگاه‌های نیمه‌صنعتی.",
    description: ["پرشر وسل‌های استیل ۴ اینچ در دستگاه‌های کوچک تا متوسط، ظاهری یکپارچه با اسکید استیل ایجاد می‌کنند."],
    features: ["بدنه استیل ۳۱۶", "درپوش‌های قابل باز شدن", "مناسب یک یا دو المان"],
    applications: ["دستگاه‌های نیمه‌صنعتی", "نوسازی سیستم‌ها"],
    specs: [],
    related: ["membrane-bw-4040", "semi-industrial-ro"],
  },
  {
    slug: "cartridge-5-micron",
    name: "فیلتر کارتریج ۵ میکرون ۴۰ اینچ",
    latin: "5 µm PP Cartridge 40\"",
    category: "parts",
    summary: "کارتریج پلی‌پروپیلن ذوب‌دمیده برای هوزینگ‌های ۴۰ اینچ؛ قطعه مصرفی پرتکرار.",
    description: ["کارتریج‌های ۵ میکرون آخرین سد مکانیکی پیش از ممبران هستند و بر اساس افت فشار هوزینگ تعویض می‌شوند."],
    features: ["پلی‌پروپیلن ذوب‌دمیده", "درجه فیلتراسیون ۵ میکرون", "سازگار با هوزینگ‌های استاندارد"],
    applications: ["هوزینگ کارتریج سیستم‌های RO", "خطوط فرایندی"],
    specs: [],
    related: ["cartridge-housing", "pressure-gauge"],
  },
  {
    slug: "feed-pump",
    name: "پمپ تغذیه سانتریفیوژ",
    latin: "Centrifugal Feed / Booster Pump",
    category: "parts",
    summary: "پمپ استیل برای تأمین فشار اولیه آب ورودی و تغذیه فیلترهای پیش‌تصفیه.",
    description: ["پمپ تغذیه آب خام را با فشار ثابت به فیلترهای شنی و کربن می‌رساند و شستشوی معکوس آن‌ها را ممکن می‌کند."],
    features: ["بدنه و پروانه استیل", "موتور با راندمان بالا", "کارکرد بی‌صدا"],
    applications: ["تغذیه پیش‌تصفیه", "افزایش فشار خط", "شستشوی معکوس فیلترها"],
    specs: [],
    related: ["multimedia-filter", "hp-pump"],
  },
  {
    slug: "pressure-gauge",
    name: "گیج فشار گلیسیرینی",
    latin: "Glycerin-Filled Pressure Gauge",
    category: "instruments",
    summary: "گیج استیل پر از گلیسیرین برای نمایش پایدار فشار در خطوط RO.",
    description: ["گلیسیرین لرزش عقربه را کم می‌کند و خواندن فشار را در کنار پمپ‌ها دقیق‌تر می‌کند."],
    features: ["بدنه استیل", "پرشده با گلیسیرین", "اتصال پایین یا پشت"],
    applications: ["ورودی و خروجی هوزینگ", "خروجی پمپ فشار قوی", "خط کنسانتره"],
    specs: [],
    related: ["cartridge-housing", "flowmeter"],
  },
  {
    slug: "flowmeter",
    name: "روتامتر پنلی",
    latin: "Panel-Mount Rotameter",
    category: "instruments",
    summary: "فلومتر شناوری برای نمایش دبی آب تولیدی و پساب روی تابلوی دستگاه.",
    description: ["روتامترها ساده‌ترین روش نمایش دبی هستند و برای تنظیم درصد بازیافت دستگاه استفاده می‌شوند."],
    features: ["لوله شفاف با درجه‌بندی", "نصب روی پنل", "بدون نیاز به برق"],
    applications: ["خط آب تولیدی", "خط کنسانتره"],
    specs: [],
    related: ["pressure-gauge", "tds-controller"],
  },
  {
    slug: "tds-controller",
    name: "کنترلر هدایت الکتریکی (TDS)",
    latin: "Conductivity / TDS Controller",
    category: "instruments",
    summary: "نمایشگر و کنترلر EC/TDS با سنسور برای پایش پیوسته کیفیت آب تولیدی.",
    description: ["کنترلر هدایت الکتریکی کیفیت آب تولیدی را پیوسته نشان می‌دهد و در صورت افت کیفیت، رله هشدار را فعال می‌کند."],
    features: ["نمایشگر دیجیتال", "رله هشدار قابل تنظیم", "سنسور با جبران دما"],
    applications: ["تابلوی دستگاه RO", "پایش آب تولیدی"],
    specs: [],
    related: ["flowmeter", "industrial-ro"],
  },
  {
    slug: "antiscalant",
    name: "آنتی‌اسکالانت ممبران",
    latin: "Membrane Antiscalant",
    category: "chemicals",
    summary: "ماده ضدرسوب مایع برای تزریق پیش از ممبران و جلوگیری از رسوب کربنات و سولفات.",
    description: ["آنتی‌اسکالانت با دوز چند ppm، تشکیل رسوب روی ممبران را به تأخیر می‌اندازد و فواصل شستشو را بیشتر می‌کند."],
    features: ["مناسب آب‌های با سختی بالا", "دوز مصرفی کم", "سازگار با ممبران‌های پلی‌آمیدی"],
    applications: ["سیستم‌های RO آب لب‌شور", "آب‌شیرین‌کن آب دریا"],
    specs: [],
    related: ["dosing-system", "membrane-bw-8040"],
  },
];

const S = (label: string, value: string, unit?: string): SpecRow => ({ label, value, unit });
const W12 = "۱۲ ماه";

const commerce: Record<string, Commerce> = {
  "industrial-ro": { sku: "AB-RO-50", sub: "industrial", price: 2450000000, priceFrom: true, stock: "order", lead: "ساخت ۴ تا ۶ هفته", warranty: "۱۸ ماه", visual: "skid", added: 10,
    specs: [S("ظرفیت تولید", "۵۰", "m³/day"), S("TDS آب ورودی", "تا ۲٬۵۰۰", "ppm"), S("درصد ریجکشن نمک", "۹۷ تا ۹۹", "%"), S("تعداد و نوع ممبران", "۶ عدد ۸۰۴۰ آب لب‌شور"), S("جنس شاسی", "استیل ۳۰۴"), S("توان الکتریکی", "۷٫۵", "kW"), S("ابعاد تقریبی", "۴۲۰۰ × ۱۳۰۰ × ۲۰۵۰", "mm")] },
  "semi-industrial-ro": { sku: "AB-RO-10", sub: "commercial", price: 685000000, stock: "in", lead: "ارسال ۷ روز کاری", warranty: W12, visual: "skid", added: 12,
    specs: [S("ظرفیت تولید", "۱۰", "m³/day"), S("TDS آب ورودی", "تا ۲٬۰۰۰", "ppm"), S("درصد ریجکشن نمک", "۹۶ تا ۹۸", "%"), S("تعداد و نوع ممبران", "۴ عدد ۴۰۴۰"), S("جنس شاسی", "استیل ۳۰۴"), S("توان الکتریکی", "۲٫۲", "kW"), S("ابعاد تقریبی", "۱۸۰۰ × ۷۰۰ × ۱۶۵۰", "mm")] },
  "seawater-ro": { sku: "AB-SW-20", sub: "seawater", price: 3900000000, priceFrom: true, stock: "order", lead: "ساخت ۸ تا ۱۰ هفته", warranty: "۱۸ ماه", visual: "skid", added: 9,
    specs: [S("ظرفیت تولید", "۲۰", "m³/day"), S("TDS آب ورودی", "تا ۴۵٬۰۰۰", "ppm"), S("درصد ریجکشن نمک", "۹۹٫۵", "%"), S("تعداد و نوع ممبران", "۴ عدد ۸۰۴۰ آب دریا"), S("جنس شاسی", "استیل ۳۱۶ / دوپلکس در خط فشار قوی"), S("توان الکتریکی", "۱۵", "kW"), S("ابعاد تقریبی", "۴۵۰۰ × ۱۴۰۰ × ۲۱۰۰", "mm")] },
  "containerized-ro": { sku: "AB-PK-100", sub: "packaged", price: 5200000000, priceFrom: true, stock: "order", lead: "ساخت ۱۰ تا ۱۲ هفته", warranty: "۱۸ ماه", visual: "container", added: 8,
    specs: [S("ظرفیت تولید", "۱۰۰", "m³/day"), S("نوع کانتینر", "۲۰ یا ۴۰ فوت"), S("مراحل", "پیش‌تصفیه، RO، ضدعفونی"), S("تهویه و روشنایی", "دارد"), S("توان الکتریکی", "۱۸", "kW")] },
  "multimedia-filter": { sku: "AB-MF-1354", sub: "media", price: 96500000, stock: "in", lead: "ارسال ۳ روز کاری", warranty: W12, visual: "tank", added: 7,
    specs: [S("دبی عبوری", "۵", "m³/h"), S("قطر مخزن", "۱۳ × ۵۴", "inch"), S("جنس مخزن", "FRP با لاینر پلی‌اتیلن"), S("فشار کاری", "۲ تا ۶", "bar"), S("نوع شیر کنترل", "اتوماتیک زمانی")] },
  "carbon-filter": { sku: "AB-CF-1354", sub: "carbon", price: 88000000, stock: "in", lead: "ارسال ۳ روز کاری", warranty: W12, visual: "tank", added: 6,
    specs: [S("دبی عبوری", "۴", "m³/h"), S("قطر مخزن", "۱۳ × ۵۴", "inch"), S("جنس مخزن", "FRP"), S("فشار کاری", "۲ تا ۶", "bar"), S("نوع شیر کنترل", "دستی / اتوماتیک")] },
  softener: { sku: "AB-SF-1465", sub: "softening", price: 74000000, oldPrice: 81000000, stock: "low", lead: "ارسال ۵ روز کاری", warranty: W12, visual: "softener", added: 11,
    specs: [S("دبی عبوری", "۳", "m³/h"), S("قطر مخزن", "۱۴ × ۶۵", "inch"), S("جنس مخزن", "FRP"), S("فشار کاری", "۲ تا ۶", "bar"), S("نوع شیر کنترل", "احیای حجمی اتوماتیک")] },
  "cartridge-housing": { sku: "AB-CH-740", sub: "filtration", price: 58000000, stock: "in", lead: "ارسال ۲ روز کاری", warranty: W12, visual: "housing", added: 5,
    specs: [S("تعداد کارتریج", "۷"), S("طول کارتریج", "۴۰", "inch"), S("جنس بدنه", "استیل ۳۰۴"), S("حداکثر فشار کاری", "۱۰", "bar"), S("سایز اتصالات", "۲", "inch")] },
  "membrane-vessel": { sku: "AB-PV-8300", sub: "vessels", price: 142000000, stock: "in", lead: "ارسال ۵ روز کاری", warranty: "۲۴ ماه", visual: "vessel", added: 4,
    specs: [S("سایز ممبران", "۸ (۸۰۴۰)", "inch"), S("تعداد المان", "۱ تا ۶"), S("فشار طراحی", "۳۰۰", "psi"), S("جنس", "FRP"), S("اتصالات", "ساید پورت ۱٫۵ اینچ")] },
  "hp-pump": { sku: "AB-HP-1012", sub: "pumps", price: 186000000, stock: "low", lead: "ارسال ۵ روز کاری", warranty: "۲۴ ماه", visual: "pump", added: 3,
    specs: [S("دبی", "۱۰", "m³/h"), S("فشار", "تا ۱۶", "bar"), S("توان موتور", "۷٫۵", "kW"), S("جنس قطعات در تماس با آب", "استیل ۳۰۴"), S("برق", "سه‌فاز ۳۸۰", "V")] },
  "dosing-system": { sku: "AB-DS-100", sub: "dosing", price: 32500000, stock: "in", lead: "ارسال ۲ روز کاری", warranty: W12, visual: "dosing", added: 2,
    specs: [S("دبی پمپ", "۰ تا ۵", "L/h"), S("حجم مخزن", "۱۰۰", "L"), S("فشار تزریق", "تا ۱۰", "bar"), S("کنترل", "دستی / پالس")] },
  "uv-system": { sku: "AB-UV-12", sub: "disinfection", price: 64000000, stock: "in", lead: "ارسال ۳ روز کاری", warranty: W12, visual: "uv", added: 13,
    specs: [S("دبی", "۱۲", "m³/h"), S("توان لامپ", "۱۲۰", "W"), S("جنس محفظه", "استیل ۳۱۶"), S("عمر لامپ", "۹٬۰۰۰", "h")] },
  "cip-system": { sku: "AB-CIP-500", sub: "cleaning", price: 210000000, priceFrom: true, stock: "order", lead: "ساخت ۳ تا ۴ هفته", warranty: W12, visual: "cip", added: 1,
    specs: [S("حجم مخزن", "۵۰۰", "L"), S("دبی پمپ", "۱۰", "m³/h"), S("جنس مخزن", "پلی‌اتیلن / استیل"), S("فیلتر", "کارتریج ۵ میکرون")] },
  "membrane-bw-8040": { sku: "AB-MB-8040", sub: "brackish", price: 39800000, oldPrice: 43500000, stock: "in", lead: "ارسال ۲ روز کاری", warranty: W12, visual: "membrane", added: 20,
    specs: [S("سایز", "۸ × ۴۰", "inch"), S("سطح فعال", "۴۰۰", "ft²"), S("دبی تولیدی (شرایط آزمون)", "۱۰٬۵۰۰", "GPD"), S("ریجکشن نمک", "۹۹٫۵", "%"), S("حداکثر فشار کاری", "۴۱", "bar")] },
  "membrane-bw-4040": { sku: "AB-MB-4040", sub: "brackish", price: 14600000, stock: "in", lead: "ارسال ۲ روز کاری", warranty: W12, visual: "membrane", added: 19,
    specs: [S("سایز", "۴ × ۴۰", "inch"), S("سطح فعال", "۸۵", "ft²"), S("دبی تولیدی (شرایط آزمون)", "۲٬۴۰۰", "GPD"), S("ریجکشن نمک", "۹۹٫۳", "%"), S("حداکثر فشار کاری", "۴۱", "bar")] },
  "membrane-sw-8040": { sku: "AB-MS-8040", sub: "seawater", price: 61000000, stock: "low", lead: "ارسال ۷ روز کاری", warranty: W12, visual: "membrane", added: 18,
    specs: [S("سایز", "۸ × ۴۰", "inch"), S("سطح فعال", "۴۰۰", "ft²"), S("دبی تولیدی (شرایط آزمون)", "۷٬۵۰۰", "GPD"), S("ریجکشن نمک", "۹۹٫۸", "%"), S("حداکثر فشار کاری", "۸۳", "bar")] },
  "vessel-4040": { sku: "AB-PV-4300", sub: "vessels", price: 22400000, stock: "in", lead: "ارسال ۳ روز کاری", warranty: W12, visual: "vessel", added: 17,
    specs: [S("سایز ممبران", "۴ (۴۰۴۰)", "inch"), S("تعداد المان", "۱"), S("فشار طراحی", "۳۰۰", "psi"), S("جنس", "استیل ۳۱۶")] },
  "cartridge-5-micron": { sku: "AB-CT-0540", sub: "filtration", price: 1450000, stock: "in", lead: "ارسال ۱ روز کاری", unit: "عدد", visual: "cartridge", added: 16,
    specs: [S("درجه فیلتراسیون", "۵", "µm"), S("طول", "۴۰", "inch"), S("قطر", "۲٫۵", "inch"), S("جنس", "پلی‌پروپیلن ذوب‌دمیده")] },
  "feed-pump": { sku: "AB-FP-0515", sub: "pumps", price: 27900000, stock: "in", lead: "ارسال ۲ روز کاری", warranty: "۲۴ ماه", visual: "pump", added: 15,
    specs: [S("دبی", "۵", "m³/h"), S("فشار", "تا ۴", "bar"), S("توان موتور", "۱٫۵", "kW"), S("جنس پروانه", "استیل ۳۰۴")] },
  "pressure-gauge": { sku: "AB-PG-25", sub: "pressure", price: 2350000, stock: "in", lead: "ارسال ۱ روز کاری", unit: "عدد", warranty: W12, visual: "gauge", added: 14,
    specs: [S("محدوده", "۰ تا ۲۵", "bar"), S("قطر صفحه", "۶۳", "mm"), S("اتصال", "۱/۴ اینچ پایین"), S("بدنه", "استیل، پرشده با گلیسیرین")] },
  flowmeter: { sku: "AB-FM-10", sub: "flow", price: 4800000, stock: "in", lead: "ارسال ۱ روز کاری", unit: "عدد", warranty: W12, visual: "flowmeter", added: 21,
    specs: [S("محدوده", "۱ تا ۱۰", "GPM"), S("اتصال", "۱", "inch"), S("نصب", "پنلی")] },
  "tds-controller": { sku: "AB-EC-200", sub: "controllers", price: 12900000, stock: "low", lead: "ارسال ۲ روز کاری", unit: "عدد", warranty: W12, visual: "controller", added: 22,
    specs: [S("محدوده اندازه‌گیری", "۰ تا ۲٬۰۰۰", "µS/cm"), S("خروجی", "رله + ۴ تا ۲۰ mA"), S("تغذیه", "۲۲۰", "V"), S("جبران دما", "اتوماتیک")] },
  antiscalant: { sku: "AB-AS-25", sub: "antiscalant", price: 9750000, stock: "in", lead: "ارسال ۲ روز کاری", unit: "گالن ۲۵ کیلویی", visual: "chemical", added: 23,
    specs: [S("حجم بسته", "۲۵", "kg"), S("دوز معمول", "۲ تا ۵", "ppm"), S("حالت", "مایع")] },
};

export const products: Product[] = [...baseProducts, ...extraProducts].map((p) => {
  const c = commerce[p.slug];
  if (!c) throw new Error(`missing commerce data for ${p.slug}`);
  return { ...p, ...c, specs: c.specs ?? p.specs };
});

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (id: CategoryId) => categories.find((c) => c.id === id)!;
export const getSub = (cat: CategoryId, sub: string) => getCategory(cat).subs.find((s) => s.id === sub);
export const featuredProducts = products.filter((p) => p.featured);
export const productsIn = (id: CategoryId) => products.filter((p) => p.category === id);

export const STOCK_LABEL: Record<Stock, string> = { in: "موجود در انبار", low: "موجودی محدود", order: "ساخت سفارشی" };
