import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { database } from "@/site/catalogue.server";
import { readStoreSettings } from "@/site/storeControl.server";
import { DEFAULT_PROFORMA_TAX, proformaTemplates } from "@/site/storeControl";
import { toLatinDigits } from "@/lib/format";
import { currentStaff } from "./auth";
import { can } from "./permissions";

async function saveProformaSettings(form: FormData) {
  "use server";
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) redirect("/admin");
  const rawTax = toLatinDigits(String(form.get("tax") ?? "")).replace("٫", ".");
  const proformaTax = Number(rawTax);
  const proformaTemplate = form.get("template");
  if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(rawTax) || proformaTax > 100 ||
      !proformaTemplates.some(({ id }) => id === proformaTemplate)) redirect("/admin?view=proforma-settings&error=input");
  await database().query(`WITH changed AS (
    INSERT INTO abnoos_store_control (settings) VALUES ($1)
    ON CONFLICT (singleton) DO UPDATE SET settings=abnoos_store_control.settings || EXCLUDED.settings
    RETURNING singleton
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT $2,'proforma.settings','settings' FROM changed`,
    [{ proformaTax, proformaTemplate }, staff.username]);
  revalidatePath("/", "layout");
  redirect("/admin?view=proforma-settings&saved=1");
}

export async function ProformaSettings() {
  const settings = await readStoreSettings();
  return <section className="admin-panel">
    <form className="admin-editor" action={saveProformaSettings}>
      <label>مالیات بر ارزش افزوده (درصد)<input name="tax" inputMode="decimal" dir="ltr" required defaultValue={settings.proformaTax ?? DEFAULT_PROFORMA_TAX} /></label>
      <fieldset className="template-picker">
        <legend>طرح پیش‌فاکتور</legend>
        <div className="template-picker__options">
          {proformaTemplates.map(({ id, name }) => <label key={id} className="template-picker__option">
            <input type="radio" name="template" value={id} defaultChecked={id === (settings.proformaTemplate ?? "classic")} />
            <span className="template-picker__sample" data-template={id} aria-hidden="true">
              <span><img src="/proforma/logo.png" alt="" /><b>پیش‌فاکتور</b></span>
              <i /><i /><i /><i />
            </span>
            <strong>{name}</strong>
          </label>)}
        </div>
      </fieldset>
      <button className="admin-primary">ذخیره تنظیمات پیش‌فاکتور</button>
    </form>
  </section>;
}
