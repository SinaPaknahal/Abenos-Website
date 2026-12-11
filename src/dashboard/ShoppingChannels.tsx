import { CopySeoAddress } from "./CopySeoAddress";
import { siteOrigin, isSearchPreview } from "@/site/seo.server";
import { publicProductData } from "@/site/publicProductData";
import { readStoreSettings } from "@/site/storeControl.server";
import { salesOpen } from "@/site/storeControl";
import type { readCatalogue } from "@/site/catalogue.server";
import { Icon } from "@/components/ui";

const number = new Intl.NumberFormat("fa-IR");

export async function ShoppingChannels({ catalogue }: { catalogue: Awaited<ReturnType<typeof readCatalogue>> }) {
  const origin = siteOrigin();
  const online = salesOpen(await readStoreSettings());
  const products = catalogue.filter(({ status, seoOptions }) => status === "published" && !seoOptions?.noindex)
    .map(({ product, seoOptions }) => ({ product, seoOptions, ...publicProductData(product, origin, online) }));
  const candidates = products.filter(({ url, images, fixedPrice, product, seoOptions }) =>
    url && images.length > 0 && fixedPrice && product.availableQuantity !== 0 &&
    (!seoOptions?.canonical || seoOptions.canonical === new URL(url).pathname));
  return <section className="seo-toolbox shopping-channels">
    <header><h2>آمادگی فروشگاه برای ترب و ایمالز</h2><Icon name="layers" size={26} /></header>
    <div className="seo-toolbox__files">
      <article><h3>ترب</h3><p>فروشگاه اینترنتی را با نشانی دامنهٔ اصلی ثبت کنید. اگر پشتیبانی نشانی نمونه خواست، یکی از محصولات زیر را بدهید.</p>
        <a href="https://panel.torob.com/" target="_blank" rel="noopener noreferrer">پنل رسمی فروشندگان ترب ↗</a></article>
      <article><h3>ایمالز</h3><p>درخواست فروشگاه آنلاین را ثبت کنید. ورود محصولات از طریق ربات پس از بررسی فروشگاه انجام می‌شود.</p>
        <a href="https://emalls.ir/ShopRequest/" target="_blank" rel="noopener noreferrer">ثبت رسمی فروشگاه در ایمالز ↗</a></article>
    </div>
    <section className="admin-panel shopping-channels__catalogue">
      <h3>لینک‌های قابل ارسال</h3>
      <p>{number.format(candidates.length)} محصول منتشرشده با عکس، قیمت قطعی و بدون موجودی صفر. این شمارش، بررسی داخلی است.</p>
      {isSearchPreview() && <p>خزش روی لوکال بسته است. این نشانی‌ها برای بعد از انتشار فروشگاه روی دامنهٔ اصلی هستند.</p>}
      {!online && <p>فروش آنلاین اکنون بسته است. پیش از ارسال لینک‌ها، قیمت و امکان خرید را روی دامنه بررسی کنید.</p>}
      {origin && <><strong>فروشگاه</strong><CopySeoAddress address={new URL("/products/", origin).href} />
        <strong>نقشهٔ سایت</strong><CopySeoAddress address={new URL("/sitemap.xml", origin).href} /></>}
      {candidates.slice(0, 3).map(({ product, url, offer }) => url && <div key={product.slug}>
        <strong>{product.name}</strong>{offer && <small> · {number.format(offer.price)} ریال</small>}
        <CopySeoAddress address={url} />
      </div>)}
      {!candidates.length && <p>محصول مناسبی برای لینک نمونه پیدا نشد.</p>}
      <p>اگر سرویس نشانی یا قالب فید اختصاصی خواست، مشخصات را از پنل همان سرویس بگیرید.</p>
    </section>
  </section>;
}
