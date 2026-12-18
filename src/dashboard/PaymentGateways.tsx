import { InstallmentPicker } from "./InstallmentPicker";
import { createCipheriv, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { database, readCatalogue } from "@/site/catalogue.server";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { Icon } from "@/components/ui";

const desk = "/admin?view=payment-gateways";
const gateways = [
  { id: "mellat", label: "به‌پرداخت ملت", docs: "https://manuals.plus/m/3872a83d748b07ed1f5d17e5ba4cbcae72d862bbf7cc6801e2596d5a0c6e9d09.pdf" },
  { id: "zarinpal", label: "زرین‌پال", docs: "https://www.zarinpal.com/docs/" },
  { id: "digipay", label: "دیجی‌پی", docs: "https://www.mydigipay.com/developers/docs/upg/?javascript#1" },
  { id: "snapppay", label: "اسنپ‌پی", docs: "https://academy.snapppay.ir/2026/06/06/snapppay-gateway-tech-guide/" },
] as const;

function encryptionKey() {
  const key = process.env.PAYMENT_SETTINGS_KEY ?? "";
  return /^[a-fA-F0-9]{64}$/.test(key) ? Buffer.from(key, "hex") : null;
}

async function saveGateway(id: string, form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "paymentGateways")) redirect("/admin");
  if (!gateways.some((gateway) => gateway.id === id)) redirect(desk);
  const key = encryptionKey();
  if (!key) redirect(desk + "&error=payment-key");
  const fields = id === "zarinpal" ? ["merchantId"] : id === "mellat" ? ["terminalId", "username", "password"] : ["clientId", "clientSecret", "username", "password"];
  const credentials = Object.fromEntries(fields.map((field) => [field, String(form.get(field) ?? "").trim()]));
  if (Object.values(credentials).some((value) => !value || value.length > 512) ||
      (id === "zarinpal" && !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(credentials.merchantId))) redirect(desk + "&error=payment-fields");

  if (id === "mellat" && !/^[1-9][0-9]{0,18}$/.test(credentials.terminalId)) redirect(desk + "&error=payment-fields");

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(id));
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(credentials), "utf8"), cipher.final()]);
  const entry = { version: 1, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), encrypted: encrypted.toString("base64") };
  await database().query(`WITH changed AS (
    INSERT INTO abnoos_store_control(settings) VALUES (jsonb_build_object('paymentGateways',jsonb_build_object($1::text,$2::jsonb)))
    ON CONFLICT (singleton) DO UPDATE SET settings=jsonb_set(abnoos_store_control.settings,'{paymentGateways}',
      coalesce(abnoos_store_control.settings->'paymentGateways','{}'::jsonb) || jsonb_build_object($1::text,$2::jsonb))
    RETURNING singleton
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $3,'payments.credentials.save',$1 FROM changed`, [id, entry, staff.username]);
  redirect(desk + "&saved=1");
}

export async function PaymentGateways({ error }: { error?: string }) {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "paymentGateways")) redirect("/admin");
  const { rows } = await database().query<{ mellat: boolean; digipay: boolean; snapppay: boolean; zarinpal: boolean; installmentProducts?: { digipay?: string[]; snapppay?: string[] } }>(
    `SELECT settings->'paymentGateways' ? 'mellat' AS mellat, settings->'paymentGateways' ? 'zarinpal' AS zarinpal, settings->'installmentProducts' AS "installmentProducts", settings->'paymentGateways' ? 'digipay' AS digipay, settings->'paymentGateways' ? 'snapppay' AS snapppay FROM abnoos_store_control WHERE singleton`,
  );
  const catalogue = await readCatalogue(true);
  const ready = !!encryptionKey();
  return <section className="gateway-desk" aria-label="درگاه‌های پرداخت">
    <header className="seo-workspace__hero"><div><h2>درگاه‌های پرداخت اعتباری</h2><p>تنظیم پرداخت آنلاین و انتخاب کالاهای قابل فروش اقساطی</p></div><Icon name="shield" size={32} /></header>
    {(!ready || error === "payment-key") && <p className="admin-notice">ذخیرهٔ رمزنگاری‌شده به کلید سرور PAYMENT_SETTINGS_KEY نیاز دارد.</p>}
    {error === "payment-fields" && <p className="admin-notice" role="alert">اطلاعات پذیرنده را بررسی کنید. برای زرین‌پال، کد پذیرندهٔ معتبر وارد کنید.</p>}
    <div className="gateway-desk__cards">
      {gateways.map(({ id, label, docs }) => <article key={id} className="admin-panel gateway-card">
        <header><span className="gateway-card__icon"><Icon name="cart" aria-hidden="true" /></span><h3>{label}</h3><span className="gateway-card__state">{id === "zarinpal" ? "پیش‌فرض · متصل نیست" : "متصل نیست"}</span></header>
        <dl><div><dt>اطلاعات پذیرندگی</dt><dd>{rows[0]?.[id] ? "ذخیره شده" : "وارد نشده"}</dd></div>
          <div><dt>اتصال به پرداخت فروشگاه</dt><dd>در انتظار پیاده‌سازی و آزمون</dd></div></dl>
        <div className="gateway-card__links"><a href={docs} target="_blank" rel="noopener noreferrer">مستندات فنی ↗</a></div>
        <details className="gateway-card__settings">
        <summary>{rows[0]?.[id] ? "جایگزینی اطلاعات پذیرنده" : "ورود اطلاعات پذیرنده"}</summary>
        <form className="admin-editor" action={saveGateway.bind(null, id)} autoComplete="off">
          <fieldset className="seo-product-section" disabled={!ready}>
            {id === "zarinpal" ? <label>کد پذیرندهٔ زرین‌پال (Merchant ID)<input name="merchantId" dir="ltr" type="password" maxLength={36} required /></label> : id === "mellat" ? <>
              <label>شمارهٔ پایانه<input name="terminalId" dir="ltr" inputMode="numeric" pattern="[1-9][0-9]{0,18}" required /></label>
              <label>نام کاربری پایانه<input name="username" dir="ltr" type="password" maxLength={512} required /></label>
              <label>رمز پایانه<input name="password" dir="ltr" type="password" maxLength={512} required /></label>
            </> : <>
            <label>Client ID<input name="clientId" dir="ltr" type="password" maxLength={512} required /></label>
            <label>Client Secret<input name="clientSecret" dir="ltr" type="password" maxLength={512} required /></label>
            <label>نام کاربری پذیرنده<input name="username" dir="ltr" type="password" maxLength={512} required /></label>
            <label>رمز پذیرنده<input name="password" dir="ltr" type="password" maxLength={512} required /></label>
            </>}
            <button className="admin-primary">{rows[0]?.[id] ? "جایگزینی اطلاعات" : "ذخیرهٔ اطلاعات"}</button>
          </fieldset>
        </form>
        </details>
      </article>)}
    </div>
    <section className="admin-panel gateway-card">
      <h3>محصولات قابل فروش اقساطی</h3>
      <p>کالاهای مجاز هر سرویس را انتخاب کنید. این انتخاب‌ها برای زمان اتصال درگاه ذخیره می‌شوند.</p>
      <InstallmentPicker products={catalogue.map(({ product }) => ({ slug: product.slug, name: product.name }))}
        initial={rows[0]?.installmentProducts ?? {}} save={saveInstallmentProducts} />
    </section>
  </section>;
}

async function saveInstallmentProducts(form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "paymentGateways")) redirect("/admin");
  const catalogue = await readCatalogue(true);
  const knownProducts = new Set(catalogue.map(({ product }) => product.slug));
  const select = (name: string) => [...new Set(form.getAll(name).map(String).filter(slug => knownProducts.has(slug)))];
  const selection = { digipay: select("digipay"), snapppay: select("snapppay") };
  await database().query(`WITH changed AS (
    INSERT INTO abnoos_store_control(settings) VALUES (jsonb_build_object('installmentProducts', $1::jsonb))
    ON CONFLICT (singleton) DO UPDATE SET settings=abnoos_store_control.settings || EXCLUDED.settings
    RETURNING singleton
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $2,'payments.installmentProducts.save','catalogue' FROM changed`,
  [JSON.stringify(selection), staff.username]);
  redirect(desk + "&saved=1");
}
