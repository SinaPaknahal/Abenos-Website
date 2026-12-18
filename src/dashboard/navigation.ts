import type { ComponentProps } from "react";
import type { Icon } from "@/components/ui";

type Item = { key: string; label: string; icon: ComponentProps<typeof Icon>["name"]; pending?: boolean };
export const groups: { label: string; items: Item[] }[] = [
  { label: "فروشگاه", items: [
    { key: "overview", label: "داشبورد", icon: "layers" },
    { key: "orders", label: "سفارش‌ها", icon: "cart" },
    { key: "proformas", label: "پیش‌فاکتورها", icon: "doc" },
    { key: "payments", label: "مدیریت پرداخت‌ها", icon: "doc" },
    { key: "customers", label: "مدیریت مشتریان", icon: "user", pending: true },
    { key: "reports", label: "گزارش‌ها و تحلیل فروش", icon: "sort", pending: true },
  ] },
  { label: "کاتالوگ", items: [
    { key: "products", label: "همه محصولات", icon: "box" },
    { key: "new", label: "افزودن محصول", icon: "plus" },
    { key: "categories", label: "دسته‌بندی‌ها", icon: "layers" },
    { key: "brands", label: "برندها", icon: "swatch", pending: true },
    { key: "attributes", label: "ویژگی‌های محصولات", icon: "filter", pending: true },
    { key: "inventory", label: "مدیریت موجودی", icon: "truck" },
    { key: "inventory-history", label: "تاریخچهٔ تغییرات موجودی", icon: "clock" },
    { key: "discounts", label: "تخفیف و کد تخفیف", icon: "doc" },
  ] },
  { label: "عملیات فروش", items: [
    { key: "prices", label: "مدیریت قیمت‌ها", icon: "sort" },
    { key: "rates", label: "نرخ ارز", icon: "sort" },
    { key: "price-history", label: "تاریخچهٔ تغییرات قیمت", icon: "clock" },
    { key: "control", label: "کنترل فروشگاه", icon: "clock" },
    { key: "payment-gateways", label: "تنظیم درگاه‌ها", icon: "shield" },
    { key: "inquiries", label: "درخواست‌های استعلام", icon: "mail" },
    { key: "proforma-settings", label: "تنظیمات پیش‌فاکتور", icon: "doc" },
    { key: "chat", label: "گفت‌وگوهای پشتیبانی", icon: "mail" },
  ] },
  { label: "مدیریت", items: [
    { key: "account", label: "حساب کاربری من", icon: "user" },
    { key: "staff", label: "کارکنان و دسترسی", icon: "shield" },
    { key: "audit", label: "گزارش فعالیت‌ها", icon: "clock" },
  ] },
  { label: "سایت", items: [
    { key: "content", label: "مدیریت مجله", icon: "doc" },
    { key: "seo", label: "مدیریت سئو", icon: "search" },
    { key: "settings", label: "تنظیمات فروشگاه", icon: "swatch", pending: true },
  ] },
];
export const items = groups.flatMap(({ items }) => items);

type SidebarLink = { key: string; label?: string; shortLabel?: string; filter?: string };
export const seoSidebarGroups = [
  { label: "صفحات و محتوا", links: [
    { scope: "products", label: "سئوی محصولات" },
    { scope: "taxonomy", label: "سئوی دسته‌ها و برندها" },
    { scope: "pages", label: "صفحات فرود و عمومی" },
    { scope: "journal", label: "سئوی مقالات" },
    { scope: "media", label: "سئوی تصاویر" },
    { scope: "projects", label: "مدیریت پروژه‌ها" },
  ] },
  { label: "سلامت فنی", links: [{ scope: "technical", label: "ممیزی صفحات" }, { scope: "tools", label: "ابزارهای فنی" }, { scope: "shopping", label: "ترب و ایمالز" }] },
  { label: "وظایف و تاریخچه", links: [
    { scope: "tasks", label: "وظایف سئو" },
    { scope: "history", label: "تاریخچهٔ فعالیت سئو" },
  ] },
];
export const seoSections = seoSidebarGroups.flatMap(({ links }) => links);

export const sidebarGroups: { label: string; links: SidebarLink[] }[] = [
  { label: "داشبورد", links: [{ key: "overview", label: "نمای کلی" }] },
  { label: "مدیریت محصولات", links: [
    { key: "products" }, { key: "new" }, { key: "categories", label: "دسته‌بندی‌ها و زیردسته‌ها", shortLabel: "دسته‌بندی‌ها" },
    { key: "products", label: "محصولات پیش‌نویس", filter: "publication=draft" },
    { key: "products", label: "محصولات نیازمند تکمیل", shortLabel: "نیازمند تکمیل", filter: "review=1" },
  ] },
  { label: "مدیریت موجودی", links: [
    { key: "inventory", label: "موجودی محصولات" },
    { key: "inventory", label: "محصولات رو به اتمام", shortLabel: "موجودی محدود", filter: "stock=low" },
    { key: "inventory", label: "محصولات ناموجود", filter: "stock=zero" },
    { key: "inventory-history", shortLabel: "تاریخچهٔ موجودی" },
  ] },
  { label: "مدیریت قیمت‌ها", links: [
    { key: "prices", label: "به‌روزرسانی قیمت محصولات", shortLabel: "به‌روزرسانی قیمت" },
    { key: "rates" }, { key: "price-history", shortLabel: "تاریخچهٔ قیمت" }, { key: "discounts" },
  ] },
  { label: "مدیریت فروش", links: [{ key: "orders" }, { key: "proformas" }, { key: "payments" }] },
  { label: "کنترل فروشگاه", links: [{ key: "control", label: "وضعیت فروش آنلاین" }, { key: "payment-gateways" }] },
  { label: "ارتباط با مشتری", links: [{ key: "inquiries" }, { key: "proforma-settings" }, { key: "chat" }] },
  { label: "تنظیمات حساب", links: [{ key: "account" }] },
  { label: "مدیریت", links: [{ key: "staff" }, { key: "audit" }] },
  ...seoSidebarGroups.map(({ label, links }) => ({
    label, links: [
      ...links.map(({ scope, label }) => ({ key: "seo", label, filter: scope === "products" ? undefined : "scope=" + scope })),
      ...(label === "صفحات و محتوا" ? [{ key: "content" }] : []),
    ],
  })),
];
