import { InquiryDesk } from "@/dashboard/InquiryDesk";
import { SupportChatDesk } from "@/components/SupportChat";
import { InventoryHistory } from "@/dashboard/InventoryHistory";
import { OperationalMarket } from "@/dashboard/OperationalMarket";
import { PriceDesk } from "@/dashboard/PriceDesk";
import { PriceHistory, RateDesk } from "@/dashboard/PricingReference";
import { DiscountDesk } from "@/dashboard/DiscountDesk";
import { StoreControl } from "@/dashboard/StoreControl";
import { NewProduct } from "@/dashboard/NewProduct";
import { NotificationOnMount } from "@/components/Notifications";
import { ProductActivity, ProductSupportOverview } from "@/dashboard/ProductSupportOverview";
import { Suspense } from "react";
import type { Metadata } from "next";
import { readCatalogue, databaseConfigured, database } from "@/site/catalogue.server";
import { currentStaff } from "@/dashboard/auth";
import { can, roleLabels } from "@/dashboard/permissions";
import { redirect } from "next/navigation";
import { updateSeo } from "@/dashboard/actions";
import { AdminOverview, SeoOverview } from "@/dashboard/Overview";
import { ProductEditor } from "@/dashboard/ProductEditor";
import { AdminShell } from "@/dashboard/AdminShell";
import { ProductTable } from "@/dashboard/ProductTable";
import { StaffDirectory, AuditLog } from "@/dashboard/StaffDirectory";
import { StaffAccount } from "@/dashboard/StaffAccount";
import { Today } from "@/dashboard/Today";
import { ExchangeRates } from "@/dashboard/ExchangeRates";
import { items } from "@/dashboard/navigation";
import { readTaxonomy } from "@/site/taxonomy.server";
import { CategoryDesk } from "@/dashboard/CategoryDesk";
import "@/dashboard/dashboard.css";

export const metadata: Metadata = {
  title: "مدیریت فروشگاه",
  manifest: "/support.webmanifest",
  robots: { index: false, follow: false },
};

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ product?: string; edit?: string; view?: string; saved?: string; error?: string; q?: string; stock?: string; publication?: string; missing?: string; review?: string; restore?: string; chat?: string; password?: string }>;
}) {
  const query = await searchParams;
  const staff = await currentStaff();
  const chatId = query.chat && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(query.chat) ? query.chat : undefined;
  if (!staff) redirect(query.view === "chat" ? "/login?staffChat=" + (chatId ?? "inbox") : "/login");
  const productAccess = can(staff.role, "products");
  const seoAccess = can(staff.role, "seo");
  const financeAccess = can(staff.role, "finance");
  const visible = items.filter(({ key, pending }) => !pending && (
    key === "overview" || key === "account" || (key === "seo" ? seoAccess : key === "staff" ? can(staff.role, "staff") : key === "audit" ? can(staff.role, "audit") : productAccess)
  ));
  const requested = query.product ? "products" : query.view ?? "overview";
  if (!visible.some(({ key }) => key === requested)) redirect("/admin");
  const [catalogue, categories] = await Promise.all([readCatalogue(true), readTaxonomy()]);
  const item = items.find(({ key }) => key === (query.product ? "products" : query.view)) ?? items[0];
  const selected = catalogue.find(({ product }) => product.slug === query.product);
  const seoEntry = item.key === "seo" && catalogue.find(({ product }) => product.slug === query.edit);
  const history = item.key === "price-history" ? (await database().query<{ id: string; slug: string; actor: string; previous: string; price: string; changed_at: Date }>(
    "SELECT id,slug,actor,previous,price,changed_at FROM abnoos_price_history ORDER BY id DESC LIMIT 50",
  )).rows : [];
  const rates = item.key === "rates" ? (await database().query<{ id: string; currency: string; price: string; actor: string; recorded_at: Date }>(
    `SELECT id,currency,price,actor,recorded_at FROM abnoos_manual_rates
      WHERE id IN (
        (SELECT id FROM abnoos_manual_rates ORDER BY id DESC LIMIT 40)
        UNION
        (SELECT DISTINCT ON (currency) id FROM abnoos_manual_rates ORDER BY currency,id DESC)
      )
      ORDER BY id DESC`,
  )).rows : [];
  const restore = item.key === "prices" && /^\d{1,18}$/.test(query.restore ?? "") ? (await database().query<{ slug: string; price: string }>(
    "SELECT slug,previous AS price FROM abnoos_price_history WHERE id=$1", [query.restore],
  )).rows.find(({ slug }) => catalogue.some(({ product }) => product.slug === slug)) : undefined;
  const coupons = item.key === "discounts" ? (await database().query<{ code: string; percent: number; active: boolean }>(
    "SELECT code, percent, active FROM abnoos_coupons ORDER BY active DESC, code",
  )).rows : [];
  const title = selected ? "ویرایش محصول" : item.label;
  const hasDatabase = databaseConfigured();
  const now = new Date();
  const activeFilter = item.key === "inventory" && ["low", "zero"].includes(query.stock ?? "")
    ? "stock=" + query.stock
    : item.key === "products" && query.review === "1" ? "review=1"
    : item.key === "products" && query.publication === "draft" ? "publication=draft" : undefined;

  return (
    <AdminShell active={item.key} activeFilter={activeFilter} title={title} lowStockCount={productAccess ? catalogue.filter(({ product }) => product.stock === "low").length : 0} allowed={visible.map(({ key }) => key)} username={staff.username} roleLabel={roleLabels[staff.role]} productSearch={productAccess}>
      <div className="admin-page-heading">
        <div className="admin-heading-context">
          <Today now={now} />
          <div>
            <h1>{title}</h1>
            <p>{item.key === "new" ? "مدیریت محصولات" : "مدیریت فروشگاه / " + item.label}</p>
          </div>
        </div>
      </div>
      {!hasDatabase && (item.key === "new" || selected) && <p className="admin-notice" role="status">ذخیرهٔ تغییرات تا زمان اتصال پایگاه‌داده غیرفعال است.</p>}
      {query.saved === "1" && <NotificationOnMount message="تغییرات ذخیره شد." tone="success" />}
      {query.error === "input" && <NotificationOnMount message="اطلاعات واردشده معتبر نیست یا نشانی محصول قبلاً ثبت شده است." tone="error" />}
      {item.key === "prices" && <PriceDesk key={query.restore ?? ""} restore={restore} products={catalogue.map(({ product }) => ({
        slug: product.slug, name: product.name, sku: product.sku,
        category: categories.find(({ id }) => id === product.category)?.name ?? product.category, price: product.price,
      }))} />}
      {item.key === "rates" && <div className="support-dashboard admin-rates-page">
        <Suspense fallback={<section className="admin-market" role="status">در حال دریافت نرخ ارز…</section>}><ExchangeRates /></Suspense>
        <RateDesk rates={rates.map((rate) => ({ ...rate, recorded_at: rate.recorded_at.toISOString() }))} />
      </div>}
      {item.key === "price-history" && <PriceHistory rows={history.map((row) => ({ ...row, changed_at: row.changed_at.toISOString(), name: catalogue.find(({ product }) => product.slug === row.slug)?.product.name }))} />}
      {item.key === "discounts" && <DiscountDesk coupons={coupons} products={catalogue.map(({ product: { slug, name, sku, category, price, oldPrice } }) => ({
        slug, name, sku, category: categories.find(({ id }) => id === category)?.name ?? category, price, oldPrice,
      }))} />}
      {item.key === "control" && <StoreControl />}
      {item.key === "inquiries" && <InquiryDesk />}
      {item.key === "chat" && <SupportChatDesk key={chatId} initialChat={chatId} />}
      {item.key === "staff" && <StaffDirectory />}
      {item.key === "account" && <StaffAccount username={staff.username} roleLabel={roleLabels[staff.role]} productAccess={productAccess} status={query.password} />}
      {item.key === "audit" && <AuditLog />}
      {item.key === "inventory-history" && <InventoryHistory catalogue={catalogue} />}
      {item.pending && <section className="admin-panel admin-empty">داده یا سرویس {item.label} هنوز به داشبورد متصل نشده است.</section>}
      {item.key === "overview" && !productAccess && <SeoOverview catalogue={catalogue} missingOnly />}
      {item.key === "overview" && staff.role === "PRODUCT_SUPPORT" && <ProductSupportOverview categories={categories} catalogue={catalogue}
        market={<Suspense fallback={<section className="admin-market" role="status">در حال دریافت نرخ ارز…</section>}><OperationalMarket /></Suspense>}
        activity={<Suspense fallback={<p role="status">در حال خواندن تغییرات…</p>}><ProductActivity /></Suspense>}
      />}
      {item.key === "overview" && financeAccess && <AdminOverview categories={categories} seoAccess={seoAccess} catalogue={catalogue} market={financeAccess && <Suspense fallback={<section className="admin-market" role="status">در حال دریافت نرخ ارز…</section>}>
          <OperationalMarket />
        </Suspense>
      } />}
      {item.key === "seo" && (seoEntry ? (
        <form className="admin-editor" action={updateSeo.bind(null, seoEntry.product.slug)}>
          <h2>{seoEntry.product.name}</h2>
          <label>عنوان سئو<input name="seoTitle" defaultValue={seoEntry.seoTitle} placeholder={seoEntry.product.name} maxLength={70} /></label>
          <label>توضیحات متا<textarea name="seoDescription" defaultValue={seoEntry.seoDescription} placeholder={seoEntry.product.summary} maxLength={170} /></label>
          <button className="admin-primary">ذخیرهٔ سئو</button>
        </form>
      ) : <SeoOverview catalogue={catalogue} missingOnly={query.missing === "1"} />)}
      {item.key === "categories" && <CategoryDesk categories={categories} enabled={hasDatabase} counts={Object.fromEntries(categories.map(({ id, subs }) => {
        const entries = catalogue.filter(({ product }) => product.category === id);
        return [id, { total: entries.length, subs: Object.fromEntries(subs.map((sub) => [
          sub.id, entries.filter(({ product }) => product.sub === sub.id).length,
        ])) }];
      }))} />}
      {item.key === "new" && <NewProduct categories={categories} enabled={hasDatabase} allowSeo={seoAccess} />}
      {item.key === "products" && selected && <ProductEditor categories={categories} key={selected.product.slug} entry={selected} enabled={hasDatabase} allowSeo={seoAccess} />}
      {(item.key === "inventory" || (item.key === "products" && !selected)) &&
        <ProductTable inventory={item.key === "inventory"} categories={categories} key={JSON.stringify([item.key, query.q, query.stock, query.publication, query.review])} catalogue={query.review === "1" ? catalogue.filter(({ product, brand, status }) => status === "published" && (!brand?.trim() || !product.images?.length || !product.specs.length)) : catalogue} initialQuery={query.q} initialStock={query.stock} initialPublication={query.publication} />}
    </AdminShell>
  );
}
