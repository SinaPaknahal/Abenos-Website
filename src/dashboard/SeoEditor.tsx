"use client";

import { useState } from "react";
import Link from "next/link";
import type { SeoFields } from "@/site/seo";
import type { Product } from "@/content/products";

export function SeoEditor({ path, name, summary, title, description, back, action, product, options, collection, canEditAdvanced = true, published = true }: {
  path: string; name: string; summary: string; title?: string; description?: string;
  back: string; action: (form: FormData) => Promise<void>;
  collection?: boolean; canEditAdvanced?: boolean; options?: SeoFields; product?: Product; published?: boolean;
}) {
  const [heading, setHeading] = useState(title ?? "");
  const [snippet, setSnippet] = useState(description ?? "");
  const [visibleName, setVisibleName] = useState(name);
  const [visibleSummary, setVisibleSummary] = useState(summary);
  const count = new Intl.NumberFormat("fa-IR");
  const [socialTitle, setSocialTitle] = useState(options?.socialTitle ?? "");
  const [socialDescription, setSocialDescription] = useState(options?.socialDescription ?? "");
  const article = path.startsWith("/journal/");
  return <section className="seo-editor-layout">
    <aside className="admin-panel seo-snippet">
      <header className="seo-preview-header"><h2>پیش‌نمایش نتیجهٔ جست‌وجو</h2>
        {published && <a className="seo-hero-action" href={path} target="_blank" rel="noopener noreferrer" aria-label="مشاهدهٔ صفحه در تب جدید">مشاهدهٔ صفحه <span aria-hidden="true">↗</span></a>}
      </header>
      <div className="seo-result">
      <small>نمای تقریبی عنوان و توضیح</small>
      <bdi>abnoos-p.com{path}</bdi>
      <strong>{heading.trim() || visibleName} | آبنوس</strong>
      <p>{snippet.trim() || visibleSummary}</p>
      </div>
      <details className="seo-product-reference"><summary>پیش‌نمایش اشتراک‌گذاری</summary><strong>{socialTitle.trim() || heading.trim() || visibleName}</strong><p>{socialDescription.trim() || snippet.trim() || visibleSummary}</p></details>
      {!published && <p>این محصول صفحهٔ عمومی فعال ندارد.</p>}
      {product && <details className="seo-product-reference">
        <summary>اطلاعات فنی و ساختار کاتالوگ</summary>
        <dl className="seo-reference-grid"><div><dt>کد کالا</dt><dd><bdi>{product.sku}</bdi></dd></div><div><dt>مدل</dt><dd><bdi>{product.latin || "ثبت نشده"}</bdi></dd></div>
          {product.specs.map(({ label, value, unit }, index) => <div key={index}><dt>{label}</dt><dd><bdi>{value ? [value, unit].filter(Boolean).join(" ") : "در انتظار تأیید فنی"}</bdi></dd></div>)}
        </dl>
        {!!product.related?.length && <><strong>محصولات مرتبط</strong><div className="seo-links seo-reference-links">{product.related.map((slug) => <Link key={slug} href={"/admin?view=seo&edit=" + encodeURIComponent(slug)}><bdi>{slug}</bdi></Link>)}</div></>}
      </details>}
    </aside>
    <form className="admin-editor seo-editor-form" action={action}>
      <header className="seo-form-heading"><small>{product ? "سئوی محصول" : collection ? "سئوی دسته یا برند" : article ? "سئوی مقاله" : "سئوی صفحه"}</small><h2>{name}</h2>
        <div className="seo-editor-checklist">
          <span data-complete={!!heading.trim()}>عنوان اختصاصی {heading.trim() ? "✓" : "· پیش‌فرض"}</span>
          <span data-complete={!!snippet.trim()}>توضیح اختصاصی {snippet.trim() ? "✓" : "· پیش‌فرض"}</span>
        </div>
        <nav className="seo-links seo-editor-jump" aria-label="بخش‌های ویرایش">
          <a href="#seo-search-fields">جست‌وجو</a><a href="#seo-sharing-fields">اشتراک‌گذاری</a>
          {product && <><a href="#seo-copy-fields">محتوای محصول</a><a href="#seo-image-fields">تصاویر</a></>}
        </nav>
      </header>
      <fieldset className="seo-product-section" id="seo-search-fields"><legend>نمایش در جست‌وجو</legend>
      <label>عنوان سئو<input name="seoTitle" value={heading} onChange={(event) => setHeading(event.target.value)} placeholder={name} maxLength={70} />
        <small>{count.format(heading.length)} از ۷۰ نویسه</small></label>
      <label>توضیحات متا<textarea name="seoDescription" value={snippet} onChange={(event) => setSnippet(event.target.value)} placeholder={summary} maxLength={170} rows={4} />
        <small>{count.format(snippet.length)} از ۱۷۰ نویسه</small></label>
      </fieldset>
      <fieldset className="seo-product-section" id="seo-sharing-fields">
        <legend>ایندکس و اشتراک‌گذاری</legend>
        {canEditAdvanced && <details className="seo-product-reference">
          <summary>تنظیمات پیشرفته</summary>
          <label>مسیر نسخهٔ اصلی (Canonical)<input name="canonical" dir="ltr" defaultValue={options?.canonical} placeholder={path} maxLength={300} /></label>
          <label className="seo-check"><input type="checkbox" name="noindex" defaultChecked={options?.noindex} /> درخواست حذف صفحه از نتایج جست‌وجو</label>
          <label className="seo-check"><input type="checkbox" name="confirmAdvanced" /> اعمال تنظیمات پیشرفته با این ذخیره</label>
        </details>}
        <label>عنوان اشتراک‌گذاری<input name="socialTitle" value={socialTitle} onChange={(event) => setSocialTitle(event.target.value)} maxLength={100} /></label>
        <label>توضیح اشتراک‌گذاری<textarea name="socialDescription" value={socialDescription} onChange={(event) => setSocialDescription(event.target.value)} maxLength={240} rows={2} /></label>
      </fieldset>
      {path === "/about/" && <fieldset className="seo-product-section"><legend>متن معرفی شرکت</legend>
        <label>معرفی کوتاه<textarea name="aboutLead" rows={3} maxLength={500} defaultValue={options?.aboutLead} placeholder="خالی برای استفاده از متن پیش‌فرض" /></label>
        <label>توضیحات تکمیلی<textarea name="aboutDetails" rows={4} maxLength={2000} defaultValue={options?.aboutDetails} placeholder="خالی برای استفاده از متن پیش‌فرض" /></label>
      </fieldset>}
      {collection && <label>معرفی مجموعه در سایت<textarea name="collectionIntro" defaultValue={options?.intro} maxLength={2000} rows={4} /></label>}
      {product && <>
        <fieldset className="seo-product-section" id="seo-copy-fields">
          <legend>محتوای صفحهٔ محصول</legend>
          <label>نام نمایشی محصول<input name="productName" required value={visibleName} onChange={(event) => setVisibleName(event.target.value)} maxLength={150} /></label>
          <label>معرفی کوتاه<textarea name="productSummary" required value={visibleSummary} onChange={(event) => setVisibleSummary(event.target.value)} maxLength={500} rows={3} /></label>
          <label>توضیحات کامل<textarea name="productDescription" defaultValue={product.description.join("\n")} maxLength={15000} rows={6} /></label>
          <label>ویژگی‌ها، هر مورد در یک سطر<textarea name="productFeatures" defaultValue={product.features.join("\n")} maxLength={3000} rows={4} /></label>
          <label>کاربردها، هر مورد در یک سطر<textarea name="productApplications" defaultValue={product.applications.join("\n")} maxLength={3000} rows={4} /></label>
        </fieldset>
        <fieldset className="seo-product-section" id="seo-image-fields">
          <legend>سئوی تصاویر · متن جایگزین (Alt Text)</legend>
          <p className="seo-image-hint">آنچه در عکس دیده می‌شود را کوتاه و دقیق بنویسید. مدل یا نوع محصول را فقط وقتی به شناخت تصویر کمک می‌کند اضافه کنید.</p>
          {product.images?.length ? product.images.map((image, index) => <label className="seo-alt-field" key={index}>
            <img className="seo-product-thumbnail" src={image} alt="" loading="lazy" />
            <span>Alt Text تصویر {count.format(index + 1)}</span>
            <input type="hidden" name="productImage" value={image} />
            <input name="productImageAlt" maxLength={180} defaultValue={product.imageAlt?.[image]} />
          </label>) : <p>هنوز عکسی در کاتالوگ برای این محصول ثبت نشده است.</p>}
        </fieldset>
      </>}
      <div className="seo-links"><button className="admin-primary">ذخیرهٔ سئو</button><Link href={back}>بازگشت به فهرست</Link></div>
    </form>
  </section>;
}
