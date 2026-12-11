"use client";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { type Category } from "@/content/products";
import { Icon } from "@/components/ui";
import { useNotification } from "@/components/Notifications";
import { updateProduct } from "./actions";
import { mediaUrl, productSlug, specsFor } from "./productFields";
import { GroupedIntegerField, GroupedPriceInput } from "./ProductPriceInput";


const numbers = new Intl.NumberFormat("fa-IR");
const localDevelopment = process.env.NODE_ENV === "development";

function PublishActions({ enabled }: { enabled: boolean }) {
  const { pending } = useFormStatus();
  return <div className="new-product-actions">
    <button className="new-product-secondary" name="status" value="draft" disabled={pending || !enabled}>ذخیرهٔ پیش‌نویس</button>
    <button className="admin-primary" name="status" value="published" disabled={pending || !enabled}>{pending ? "در حال ذخیره…" : "انتشار محصول"}</button>
  </div>;
}

export function NewProduct({ categories, enabled, allowSeo }: { categories: Category[]; enabled: boolean; allowSeo: boolean }) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [slug, setSlug] = useState<string | null>(null);
  const [category, setCategory] = useState(categories.find((item) => item.subs.length)?.id ?? "");
  const [price, setPrice] = useState("");
  const [oldPrice, setOldPrice] = useState("");
  const [summary, setSummary] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const imagePicker = useRef<HTMLInputElement>(null);
  const [dirty, setDirty] = useState(false);
  const notify = useNotification();
  const current = categories.find((item) => item.id === category);
  const discount = Number(oldPrice) > Number(price) && price !== ""
    ? Math.round((1 - Number(price) / Number(oldPrice)) * 100) : null;

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);

  const addImage = () => {
    const url = mediaUrl(imageUrl.trim());
    if (!url || url.length > 2000) {
      notify({ tone: "error", message: localDevelopment
        ? "نشانی مستقیم تصویر را با HTTPS یا از localhost وارد کنید."
        : "نشانی مستقیم تصویر را با HTTPS وارد کنید." });
      return;
    }
    if (!images.includes(url) && images.length < 8) setImages([...images, url]);
    setImageUrl("");
    setDirty(true);
  };
  const moveImage = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setImages(reordered);
  };
  const uploadImage = async (file: File) => {
    if (uploading || images.length >= 8) return;
    setUploading(true);
    setDirty(true);
    try {
      const response = await fetch("/api/product-images/", { method: "POST", body: file });
      if (!response.ok) {
        notify({ tone: "error", message: response.status === 413 ? "حجم تصویر باید حداکثر ۴ مگابایت باشد."
          : response.status === 415 ? "فایل JPG، PNG یا WebP انتخاب کنید."
          : response.status === 403 ? "برای بارگذاری تصویر دوباره وارد پنل شوید." : "بارگذاری تصویر انجام نشد." });
        return;
      }
      const { url } = await response.json() as { url: string };
      setImages((previous) => previous.includes(url) ? previous : [...previous, url]);
    } catch {
      notify({ tone: "error", message: "ارتباط با سرور برای بارگذاری تصویر برقرار نشد." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className="admin-editor new-product" action={updateProduct.bind(null, "")}
      onChange={() => setDirty(true)} onSubmit={(event) => {
        if (uploading) { event.preventDefault(); return; }
        if (oldPrice && Number(oldPrice) <= Number(price)) {
          event.preventDefault();
          notify({ tone: "error", message: "قیمت پیش از تخفیف باید از قیمت فروش بیشتر باشد." });
          event.currentTarget.querySelector<HTMLInputElement>("#new-product-old-price")?.focus();
          return;
        }
        setDirty(false);
      }}
      onInvalid={() => notify({ tone: "warning", message: "فیلدهای ضروری محصول را بررسی کنید." })}>
      <div className="new-product-fields">
        <fieldset className="new-product-section" disabled={!enabled}>
          <legend><Icon name="box" /> اطلاعات اصلی</legend>
          <label>نام محصول <input name="name" placeholder="مثلاً ممبران اسمز معکوس ۸۰۴۰" value={name} onChange={(e) => {
            setName(e.target.value);
            if (!sku.trim() && e.target.value.trim()) setSku("AB-" + crypto.randomUUID().slice(0, 8).toUpperCase());
          }} required maxLength={150} /></label>
          <div className="admin-fields">
            <label>کد کالا<input name="sku" dir="ltr" value={sku} onChange={(e) => setSku(e.target.value)} required maxLength={80} /><small>با وارد کردن نام، کد پیشنهاد می‌شود. می‌توانید آن را تغییر دهید.</small></label>
            <label>نشانی صفحه <input name="slug" aria-describedby="new-product-slug-help" dir="ltr" value={slug ?? productSlug(sku || name)} onChange={(e) => setSlug(e.target.value)} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={100} /><small id="new-product-slug-help">با کد لاتین کالا ساخته می‌شود و قابل ویرایش است.</small></label>
          </div>
          <div className="admin-fields">
            <label>دسته‌بندی<select name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {!current && <option value="">ابتدا یک دسته و زیردسته بسازید</option>}
              {categories.filter((item) => item.subs.length).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select></label>
            <label>زیردسته<select key={category} name="subcategory" required>{current?.subs.map((sub) => <option key={sub.id} value={sub.id}>{sub.name}</option>)}</select></label>
          </div>
          <label>خلاصهٔ محصول<textarea name="summary" placeholder="کاربرد اصلی و مهم‌ترین ویژگی محصول" rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} required maxLength={500} /></label>
          <details><summary>برند، مدل و مشخصات فنی</summary>
            <div className="admin-fields">
              <label>برند / سازنده<input name="brand" maxLength={100} /></label>
              <label>مدل<input name="model" dir="ltr" maxLength={100} /></label>
              <label>شماره قطعه<input name="partNumber" dir="ltr" maxLength={100} /></label>
            </div>
            <label>توضیحات کامل<textarea name="description" rows={5} maxLength={15000} /></label>
            <div className="admin-fields" key={category}>
              {specsFor(category).map((label, index) => <label key={label}>{label}<input name={"spec-" + index} maxLength={180} placeholder="مقدار و واحد" /></label>)}
            </div>
            <div className="admin-fields">
              <label>ویژگی‌ها، هر مورد یک خط<textarea name="features" rows={3} maxLength={3000} /></label>
              <label>کاربردها، هر مورد یک خط<textarea name="applications" rows={3} maxLength={3000} /></label>
            </div>
          </details>
        </fieldset>
        <fieldset className="new-product-section" disabled={!enabled}>
          <legend><Icon name="truck" /> قیمت و موجودی</legend>
          <div className="admin-fields">
            <label>قیمت فروش (ریال)<GroupedPriceInput value={price} onValueChange={setPrice} required /><input type="hidden" name="price" value={price} /></label>
            <label>قیمت پیش از تخفیف (ریال)<GroupedPriceInput id="new-product-old-price" value={oldPrice} onValueChange={setOldPrice} /><input type="hidden" name="oldPrice" value={oldPrice} /></label>
            <GroupedIntegerField name="quantity" label="تعداد قابل فروش" />
            <GroupedIntegerField name="minimumStock" label="حد هشدار موجودی" />
            <label>وضعیت تأمین<select name="stock"><option value="in">موجود</option><option value="low">موجودی محدود</option><option value="order">سفارشی</option></select></label>
          </div>
        </fieldset>
        <fieldset className="new-product-section" disabled={!enabled}>
          <legend><Icon name="layers" /> گالری تصاویر</legend>
          <div className="new-product-upload">
            <div className="new-product-upload-copy">
              <span className="new-product-upload-icon"><Icon name="layers" aria-hidden="true" /></span>
              <div><strong>بارگذاری از دستگاه</strong><p id="new-product-upload-status" role="status">{uploading ? "در حال بارگذاری تصویر…" : images.length >= 8 ? "ظرفیت گالری تکمیل شده است." : "JPG، PNG یا WebP · حداکثر ۴ مگابایت"}</p></div>
            </div>
            <button type="button" className="new-product-secondary" aria-describedby="new-product-upload-status" disabled={uploading || images.length >= 8} onClick={() => imagePicker.current?.click()}><Icon name="plus" aria-hidden="true" /> انتخاب تصویر</button>
            <input ref={imagePicker} hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading || images.length >= 8} onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void uploadImage(file);
            }} />
          </div>
          <details className="new-product-image-link">
            <summary>افزودن از طریق لینک</summary>
            <div className="new-product-media-input">
            <input type="text" inputMode="url" aria-label="نشانی تصویر" aria-describedby="new-product-image-help" dir="ltr" placeholder={localDevelopment ? "http://localhost:3000/image.jpg" : "https://"} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              if (!uploading && images.length < 8) addImage();
            }} />
              <button type="button" className="new-product-secondary" onClick={addImage} disabled={uploading || images.length >= 8}>افزودن به گالری</button>
            </div>
            <p id="new-product-image-help">{localDevelopment ? "نشانی مستقیم HTTPS یا HTTP روی localhost" : "نشانی مستقیم تصویر با HTTPS"}</p>
          </details>
          {!!images.length && <ul className="new-product-gallery">{images.map((url, index) => <li key={url}>
            <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" />
            <input type="hidden" name="images" value={url} />
            {index === 0 ? <span className="new-product-gallery-primary">تصویر اصلی</span>
              : <button type="button" onClick={() => setImages([url, ...images.filter((item) => item !== url)])}>انتخاب به‌عنوان اصلی</button>}
            <div className="new-product-gallery-actions">
              <button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} aria-label="انتقال تصویر به جایگاه قبلی">قبلی</button>
              <button type="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)} aria-label="انتقال تصویر به جایگاه بعدی">بعدی</button>
              <button type="button" onClick={() => setImages(images.filter((item) => item !== url))}>حذف</button>
            </div>
          </li>)}</ul>}
        </fieldset>
        {allowSeo && <fieldset className="new-product-section" disabled={!enabled}>
          <legend><Icon name="search" /> سئوی محصول</legend>
          <label>عنوان سئو<input name="seoTitle" maxLength={70} /></label>
          <label>توضیحات متا<textarea name="seoDescription" maxLength={170} /></label>
        </fieldset>}
      </div>
      <aside className="new-product-publish" aria-label="پیش‌نمایش و انتشار">
        <h2>پیش‌نمایش کارت فروشگاه</h2>
        <div className="new-product-preview">
          <div className="new-product-preview-media">
            {images[0] ? <img src={images[0]} alt="" referrerPolicy="no-referrer" /> : <Icon name="box" aria-hidden="true" />}
            <small>{current?.name}</small>
          </div>
          <div className="new-product-preview-body">
            {sku && <small dir="ltr">{sku}</small>}
            <strong>{name || "نام محصول"}</strong>
            {summary && <p>{summary}</p>}
          </div>
          <div className="new-product-preview-price">
            {price !== "" ? <><b>{numbers.format(Number(price))}</b> <small>ریال</small>{discount != null && <small> · {numbers.format(discount)}٪ تخفیف</small>}</> : <small>قیمت فروش</small>}
          </div>
        </div>
        <label className="new-product-feature"><input type="checkbox" name="featured" value="1" disabled={!enabled} /> محصول ویژه</label>
        <PublishActions enabled={enabled && !uploading && !!current} />
      </aside>
    </form>
  );
}
