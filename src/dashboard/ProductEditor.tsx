import Link from "next/link";
import type { Category } from "@/content/products";
import { ProductVisual } from "@/components/ProductCard";
import { Icon } from "@/components/ui";
import type { readCatalogue } from "@/site/catalogue.server";
import { updateProduct } from "./actions";
import { GroupedIntegerField } from "./ProductPriceInput";

type Entry = Awaited<ReturnType<typeof readCatalogue>>[number];

export function ProductEditor({ categories, entry, enabled, allowSeo }: {
  categories: Category[];
  entry: Entry;
  enabled: boolean;
  allowSeo: boolean;
}) {
  const { product } = entry;
  return (
    <form className="admin-editor product-edit" action={updateProduct.bind(null, product.slug)}>
      <div className="new-product-fields">
        <fieldset disabled={!enabled}>
          <legend><Icon name="box" aria-hidden="true" /> اطلاعات اصلی</legend>
          <label>نام محصول<input name="name" defaultValue={product.name} required maxLength={150} /></label>
          <div className="admin-fields">
            <label>کد کالا<input name="sku" dir="ltr" maxLength={80} required defaultValue={product.sku} /></label>
            <label>دسته و زیردسته<select name="classification" defaultValue={product.category + "/" + product.sub}>
              {categories.filter(({ subs }) => subs.length).map((category) => <optgroup key={category.id} label={category.name}>{category.subs.map((sub) =>
                <option key={sub.id} value={category.id + "/" + sub.id}>{sub.name}</option>)}</optgroup>)}
            </select></label>
          </div>
          <label>خلاصهٔ محصول<textarea name="summary" rows={2} defaultValue={product.summary} required maxLength={500} /></label>
          <details>
            <summary>برند، مدل و توضیحات کامل</summary>
            <div className="admin-fields">
              <label>برند / سازنده<input name="brand" defaultValue={entry.brand} maxLength={100} /></label>
              <label>مدل<input name="model" dir="ltr" maxLength={100} defaultValue={product.latin} /></label>
              <label>شماره قطعه<input name="partNumber" dir="ltr" defaultValue={entry.partNumber} maxLength={100} /></label>
            </div>
            <label>توضیحات کامل<textarea name="description" rows={5} defaultValue={product.description.join("\n\n")} maxLength={15000} /></label>
          </details>
        </fieldset>
        <fieldset id="product-inventory" disabled={!enabled}>
          <legend><Icon name="truck" aria-hidden="true" /> قیمت و موجودی</legend>
          <div className="admin-fields">
            <GroupedIntegerField name="price" label="قیمت فروش (ریال)" initialValue={product.price * 10} required />
            <GroupedIntegerField name="oldPrice" label="قیمت پیش از تخفیف (ریال)" initialValue={product.oldPrice == null ? undefined : product.oldPrice * 10} />
            <GroupedIntegerField name="quantity" label="تعداد قابل فروش" initialValue={entry.quantity ?? undefined} />
            <GroupedIntegerField name="minimumStock" label="حد هشدار موجودی" initialValue={entry.minimumStock ?? undefined} />
            <label>وضعیت تأمین<select name="stock" defaultValue={product.stock}>
              <option value="in">موجود</option><option value="low">موجودی محدود</option><option value="order">سفارشی</option>
            </select></label>
          </div>
          <label className="admin-control-check"><input name="priceFrom" type="checkbox" defaultChecked={product.priceFrom} /> نمایش قیمت پایه (از … ریال)</label>
        </fieldset>
        <fieldset disabled={!enabled}>
          <legend><Icon name="layers" aria-hidden="true" /> تصاویر و مشخصات فنی</legend>
          <label>نشانی تصاویر، هر تصویر یک خط<textarea name="imageList" dir="ltr" defaultValue={product.images?.join("\n")} /></label>
          <details>
            <summary>مشخصات، ویژگی‌ها و محصولات مرتبط</summary>
            <label>مشخصات فنی، هر خط «نام | مقدار | واحد»<textarea name="specList" rows={5}
              defaultValue={product.specs.map(({ label, value, unit }) => [label, value ?? "", unit ?? ""].join(" | ")).join("\n")} /></label>
            <div className="admin-fields">
              <label>ویژگی‌ها، هر مورد یک خط<textarea name="features" rows={3} defaultValue={product.features.join("\n")} maxLength={3000} /></label>
              <label>کاربردها، هر مورد یک خط<textarea name="applications" rows={3} defaultValue={product.applications.join("\n")} maxLength={3000} /></label>
            </div>
            <label>نشانی کوتاه محصولات مرتبط، هر مورد یک خط<textarea name="related" dir="ltr" defaultValue={product.related.join("\n")} /></label>
          </details>
        </fieldset>
        {allowSeo && <fieldset id="product-seo" disabled={!enabled}>
          <legend><Icon name="search" aria-hidden="true" /> سئوی صفحهٔ محصول</legend>
          <label>عنوان سئو<input name="seoTitle" defaultValue={entry.seoTitle} placeholder={product.name} maxLength={70} /></label>
          <label>توضیحات متا<textarea name="seoDescription" defaultValue={entry.seoDescription} placeholder={product.summary} maxLength={170} /></label>
        </fieldset>}
      </div>
      <aside className="new-product-publish product-edit-publish" aria-label="انتشار و ذخیرهٔ تغییرات">
        <div className="product-edit-current">
          <div className="admin-thumb" aria-hidden="true"><ProductVisual product={product} /></div>
          <div><h2>{product.name}</h2><bdi>{product.sku}</bdi></div>
        </div>
        <label>وضعیت انتشار<select name="status" defaultValue={entry.status} disabled={!enabled}>
          <option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option><option value="archived">بایگانی</option>
        </select></label>
        <label className="admin-control-check"><input name="featured" type="checkbox" defaultChecked={product.featured} disabled={!enabled} /> محصول ویژه</label>
        <button className="admin-primary" disabled={!enabled}>ذخیرهٔ تغییرات</button>
        {entry.status === "published" && <Link className="new-product-secondary" href={"/products/" + product.slug}>مشاهده در فروشگاه</Link>}
      </aside>
    </form>
  );
}
