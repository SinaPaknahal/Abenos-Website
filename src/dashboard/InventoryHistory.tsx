import Link from "next/link";
import { Icon } from "@/components/ui";
import { database, type readCatalogue } from "@/site/catalogue.server";

const time = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });

export async function InventoryHistory({ catalogue }: { catalogue: Awaited<ReturnType<typeof readCatalogue>> }) {
  const names = new Map(catalogue.map(({ product }) => [product.slug, product.name]));
  try {
    const { rows } = await database().query<{ id: string; resource: string; actor: string; happened_at: Date }>(
      "SELECT id, resource, actor, happened_at FROM abnoos_audit WHERE action = 'inventory.update' ORDER BY id DESC LIMIT 50",
    );
    return <section className="admin-panel" aria-labelledby="inventory-history-title">
      <header className="price-history-head">
        <Icon name="clock" aria-hidden="true" />
        <div><h2 id="inventory-history-title">آخرین تغییرات ثبت‌شده</h2><p>محصول، ثبت‌کننده و زمان هر تغییر موجودی</p></div>
      </header>
      {rows.length ? <ul className="admin-inventory-history">
        {rows.map(({ id, resource, actor, happened_at }) => <li key={id}>
          <div className="admin-inventory-event">
            <strong>{names.get(resource) ?? <bdi>{resource}</bdi>}</strong>
            <div className="admin-inventory-event-meta">
              <span><Icon name="user" aria-hidden="true" /><bdi>{actor}</bdi></span>
              <time dateTime={happened_at.toISOString()}><Icon name="clock" aria-hidden="true" />{time.format(happened_at)}</time>
            </div>
          </div>
          {names.has(resource) && <Link className="new-product-secondary" href={"/admin?product=" + encodeURIComponent(resource) + "#product-inventory"}>موجودی محصول</Link>}
        </li>)}
      </ul> : <p className="admin-empty" role="status">هنوز تغییری در موجودی ثبت نشده است.</p>}
    </section>;
  } catch {
    return <p className="admin-panel" role="status">خواندن تاریخچهٔ موجودی ممکن نشد.</p>;
  }
}
