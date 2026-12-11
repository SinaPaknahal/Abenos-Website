import Link from "next/link";
import { database } from "@/site/catalogue.server";
import { readStoreSettings } from "@/site/storeControl.server";
import { salesOpen } from "@/site/storeControl";
import { currentStaff } from "./auth";
import { can } from "./permissions";
import { ExchangeRates, type ManualRate } from "./ExchangeRates";

export async function OperationalMarket() {
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return null;
  const [settings, { rows }] = await Promise.all([
    readStoreSettings(),
    database().query<ManualRate>(`
      SELECT DISTINCT ON (currency) currency, price, recorded_at
      FROM abnoos_manual_rates
      WHERE currency IN ('USD', 'EUR', 'GBP', 'AED')
      ORDER BY currency, id DESC
    `),
  ]);
  return <ExchangeRates manualRates={rows} footer={
    <Link href="/admin?view=control">فروش آنلاین {salesOpen(settings) ? "باز است" : "متوقف است"} ←</Link>
  } />;
}
