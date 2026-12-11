import { process } from "@/content/site";

export const journalSamples = [
  {
    slug: "feedwater-analysis", image: false, title: "آنالیز آب ورودی",
    intro: process[0].text,
    body: "برای شروع طراحی، نمونه‌ای از آب در شرایط معمول بهره‌برداری تهیه کنید. محل نمونه‌برداری، تغییرات فصلی منبع و مصرف روزانه را همراه نتایج آزمایش ثبت کنید.",
  },
  {
    slug: "reverse-osmosis-pretreatment", image: false, title: "پیش‌تصفیه برای اسمز معکوس",
    intro: process[1].text,
    body: "تجهیزات پیش‌تصفیه بر اساس کیفیت آب ورودی انتخاب می‌شوند. کدورت و ذرات معلق، سختی و مواد باقی‌مانده از ضدعفونی هرکدام روی انتخاب تجهیزات و نگهداری ممبران اثر دارند.",
  },
  {
    slug: "industrial-reverse-osmosis", image: false, title: "اسمز معکوس صنعتی",
    intro: process[3].text,
    body: "برای مقایسه دستگاه‌ها، دبی آب تولیدی، کیفیت مورد نیاز و حجم پساب را با شرایط واقعی آب ورودی بررسی کنید. ظرفیت اسمی به‌تنهایی معیار کافی برای انتخاب دستگاه نیست.",
  },
];
