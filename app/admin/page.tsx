import { seoSections } from "@/dashboard/navigation";
import { SeoWorkspace } from "@/dashboard/SeoWorkspace";
import { JournalDesk } from "@/dashboard/JournalDesk";
import { InquiryDesk } from "@/dashboard/InquiryDesk";
import { ProformaSettings } from "@/dashboard/ProformaSettings";
import { SupportChatDesk } from "@/components/SupportChat";
import { InventoryHistory } from "@/dashboard/InventoryHistory";
import { OperationalMarket } from "@/dashboard/OperationalMarket";
import { PriceDesk } from "@/dashboard/PriceDesk";
import { PriceHistory, RateDesk } from "@/dashboard/PricingReference";
import { DiscountDesk } from "@/dashboard/DiscountDesk";
import { StoreControl } from "@/dashboard/StoreControl";
import { PaymentGateways } from "@/dashboard/PaymentGateways";
import { PerformanceSummary } from "@/dashboard/PerformanceSummary";
import { seoListPagination, seoListPageSize } from "@/dashboard/SeoListPager";
import { NewProduct } from "@/dashboard/NewProduct";
import { NotificationOnMount } from "@/components/Notifications";
import { ProductActivity, ProductSupportOverview } from "@/dashboard/ProductSupportOverview";
import { Suspense } from "react";
import type { Metadata } from "next";
import { readCatalogue, databaseConfigured, database } from "@/site/catalogue.server";
import { currentStaff } from "@/dashboard/auth";
import { can, roleLabels } from "@/dashboard/permissions";
import { redirect } from "next/navigation";
import { AdminOverview } from "@/dashboard/Overview";
import { ProductEditor } from "@/dashboard/ProductEditor";
import { AdminShell } from "@/dashboard/AdminShell";
import { ProductTable } from "@/dashboard/ProductTable";
import { StaffDirectory, AuditLog, OperationsWidgets } from "@/dashboard/StaffDirectory";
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
  searchParams: Promise<{ product?: string; edit?: string; view?: string; saved?: string; error?: string; q?: string; stock?: string; publication?: string; missing?: string; review?: string; restore?: string; chat?: string; password?: string; actor?: string; period?: string; kind?: string; before?: string; scope?: string; issue?: string; seoPage?: string; journalPage?: string }>;
}) {
  const query = await searchParams;
  const staff = await currentStaff();
  const chatId = query.chat && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(query.chat) ? query.chat : undefined;
  if (!staff) redirect(query.view === "chat" ? "/login?staffChat=" + (chatId ?? "inbox") : "/login");
  const productAccess = can(staff.role, "products");
  const seoAccess = can(staff.role, "seo");
  const financeAccess = can(staff.role, "finance");
  if (query.view === "installments" && !query.product) redirect("/admin/?view=" + (can(staff.role, "paymentGateways") ? "payment-gateways" : "overview"));
  const visible = items.filter(({ key, pending }) => !pending && (
    key === "overview" || key === "account" || (key === "payments" ? can(staff.role, "orderPayments") : key === "payment-gateways" ? can(staff.role, "paymentGateways") : key === "seo" ? seoAccess : key === "content" ? can(staff.role, "journal") : key === "staff" ? can(staff.role, "staff") : key === "audit" ? can(staff.role, "audit") : productAccess)
  ));
  const requested = query.product ? "products" : query.view ?? "overview";
  if (!visible.some(({ key }) => key === requested)) redirect("/admin");
  const [catalogue, categories] = await Promise.all([readCatalogue(true), readTaxonomy()]);
  const item = items.find(({ key }) => key === (query.product ? "products" : query.view)) ?? items[0];
  const compactSeoOverview = item.key === "overview" && staff.role === "SEO_SPECIALIST";
  const selected = catalogue.find(({ product }) => product.slug === query.product);
  const historyTotal = item.key === "price-history" ? (await database().query<{ count: number }>("SELECT count(*)::int AS count FROM abnoos_price_history")).rows[0].count : 0;
  const historyPage = seoListPagination(historyTotal, query.seoPage);
  const history = item.key === "price-history" ? (await database().query<{ id: string; slug: string; actor: string; previous: string; price: string; changed_at: Date }>(
    "SELECT id,slug,actor,previous,price,changed_at FROM abnoos_price_history ORDER BY id DESC LIMIT $1 OFFSET $2", [seoListPageSize, historyPage.offset],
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
  const coupons = item.key === "discounts" ? (await database().query<{ code: string; percent: number; active: boolean; capacity: number | null; used: number }>(
    `SELECT code, percent, active, capacity, coalesce(usage.used,0)::int AS used FROM abnoos_coupons
      LEFT JOIN (SELECT payload->>'couponCode' AS code, count(DISTINCT payload->>'couponCustomer') AS used
        FROM abnoos_inquiries WHERE payload->>'kind'='proforma' AND payload ? 'couponCode' GROUP BY 1) usage USING (code)
      ORDER BY active DESC, code`,
  )).rows : [];
  const title = selected ? "ویرایش محصول" : item.key === "seo" && query.scope === "projects" ? "مدیریت پروژه‌ها" : item.label;
  const hasDatabase = databaseConfigured();
  const now = new Date();
  const activeFilter = item.key === "inventory" && ["low", "zero"].includes(query.stock ?? "")
    ? "stock=" + query.stock
    : item.key === "products" && query.review === "1" ? "review=1"
    : item.key === "products" && query.publication === "draft" ? "publication=draft"
    : item.key === "seo" && seoSections.some(({ scope }) => scope !== "products" && scope === query.scope) ? "scope=" + query.scope : undefined;

  return (
    <AdminShell active={item.key} activeFilter={activeFilter} title={title} lowStockCount={productAccess ? catalogue.filter(({ product }) => product.stock === "low").length : 0} allowed={visible.map(({ key }) => key)} username={staff.username} roleLabel={roleLabels[staff.role]} productSearch={productAccess}>
      {!compactSeoOverview && <div className={((item.key === "overview" && !productAccess) || (item.key === "seo" && query.edit)) ? "admin-page-heading seo-compact-heading" : "admin-page-heading"}>
        <div className="admin-heading-context">
          <Today now={now} />
          <div>
            <h1>{title}</h1>
            <p>{item.key === "new" ? "مدیریت محصولات" : "مدیریت فروشگاه / " + item.label}</p>
          </div>
        </div>
      </div>}
      {!hasDatabase && (item.key === "new" || selected) && <p className="admin-notice" role="status">ذخیرهٔ تغییرات تا زمان اتصال پایگاه‌داده غیرفعال است.</p>}
      {query.saved === "1" && <NotificationOnMount message="تغییرات ذخیره شد." tone="success" />}
      {query.error === "input" && <NotificationOnMount message="اطلاعات واردشده معتبر نیست یا نشانی محصول قبلاً ثبت شده است." tone="error" />}
      {query.error === "duplicate" && item.key === "staff" && <NotificationOnMount message="این نام کاربری قبلاً ثبت شده است." tone="error" />}
      {query.error === "images" && item.key === "seo" && <NotificationOnMount message="تصاویر محصول تغییر کرده‌اند. متن جایگزین تصاویر فعلی را دوباره بررسی کنید." tone="error" />}
      {item.key === "prices" && <PriceDesk key={query.restore ?? ""} restore={restore} products={catalogue.map(({ product }) => ({
        slug: product.slug, name: product.name, sku: product.sku,
        category: categories.find(({ id }) => id === product.category)?.name ?? product.category, price: product.price,
      }))} />}
      {item.key === "rates" && <div className="support-dashboard admin-rates-page">
        <Suspense fallback={<section className="admin-market" role="status">در حال دریافت نرخ ارز…</section>}><ExchangeRates /></Suspense>
        <RateDesk rates={rates.map((rate) => ({ ...rate, recorded_at: rate.recorded_at.toISOString() }))} />
      </div>}
      {item.key === "price-history" && <PriceHistory current={historyPage.current} last={historyPage.last} total={historyTotal} rows={history.map((row) => ({ ...row, changed_at: row.changed_at.toISOString(), name: catalogue.find(({ product }) => product.slug === row.slug)?.product.name }))} />}
      {item.key === "discounts" && <DiscountDesk coupons={coupons} products={catalogue.map(({ product: { slug, name, sku, category, price, oldPrice } }) => ({
        slug, name, sku, category: categories.find(({ id }) => id === category)?.name ?? category, price, oldPrice,
      }))} />}
      {item.key === "control" && <StoreControl />}
      {item.key === "payment-gateways" && <PaymentGateways error={query.error} />}
      {item.key === "payments" && <InquiryDesk orders payments page={query.seoPage} q={query.q} status={query.publication} />}
      {item.key === "proformas" && <InquiryDesk proformas page={query.seoPage} q={query.q} status={query.publication} />}
      {item.key === "orders" && <InquiryDesk orders page={query.seoPage} q={query.q} status={query.publication} />}
      {item.key === "inquiries" && <InquiryDesk page={query.seoPage} q={query.q} kind={query.kind} status={query.publication} overdue={query.scope === "overdue"} />}
      {item.key === "proforma-settings" && <ProformaSettings />}
      {item.key === "content" && <JournalDesk edit={query.edit} q={query.q} publication={query.publication} page={query.journalPage} />}
      {item.key === "chat" && <SupportChatDesk key={chatId} initialChat={chatId} />}
      {item.key === "staff" && <StaffDirectory />}
      {item.key === "account" && <StaffAccount username={staff.username} roleLabel={roleLabels[staff.role]} productAccess={productAccess} status={query.password} />}
      {item.key === "audit" && <AuditLog actor={query.actor?.trim().slice(0, 64) || undefined} period={query.period} kind={query.kind} before={query.before} role={query.scope} />}
      {item.key === "inventory-history" && <InventoryHistory catalogue={catalogue} />}
      {item.pending && <section className="admin-panel admin-empty">داده یا سرویس {item.label} هنوز به داشبورد متصل نشده است.</section>}
      {item.key === "overview" && !productAccess && <SeoWorkspace catalogue={catalogue} scope="overview" compactDate={compactSeoOverview ? now : undefined} />}
      {item.key === "overview" && staff.role === "PRODUCT_SUPPORT" && <ProductSupportOverview categories={categories} catalogue={catalogue}
        performance={<PerformanceSummary includeSeo={false} />}
        market={<Suspense fallback={<section className="admin-market" role="status">در حال دریافت نرخ ارز…</section>}><OperationalMarket /></Suspense>}
        activity={<Suspense fallback={<p role="status">در حال خواندن تغییرات…</p>}><ProductActivity /></Suspense>}
      />}
      {item.key === "overview" && can(staff.role, "audit") && <OperationsWidgets />}
      {item.key === "overview" && financeAccess && <PerformanceSummary catalogue={catalogue} includeSeo={seoAccess} />}
      {item.key === "overview" && financeAccess && <AdminOverview categories={categories} seoAccess={seoAccess} catalogue={catalogue} market={financeAccess && <Suspense fallback={<section className="admin-market" role="status">در حال دریافت نرخ ارز…</section>}>
          <OperationalMarket />
        </Suspense>
      } />}
      {item.key === "seo" && <SeoWorkspace catalogue={catalogue} scope={query.scope} kind={query.kind} canEditCoreSeo={staff.role === "SUPER_ADMIN"} q={query.q} publication={query.publication}
        issue={query.issue} page={query.seoPage} edit={query.edit} missingOnly={query.missing === "1"} />}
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
