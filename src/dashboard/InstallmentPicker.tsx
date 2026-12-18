"use client";
import { useState } from "react";

const providers = { digipay: "دیجی‌پی", snapppay: "اسنپ‌پی" } as const;
type Provider = keyof typeof providers;
type Selection = Partial<Record<Provider, string[]>>;

export function InstallmentPicker({ products, initial, save }: {
  products: { slug: string; name: string }[];
  initial: Selection;
  save: (form: FormData) => Promise<void>;
}) {
  const [provider, setProvider] = useState<Provider>("digipay");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(initial);
  const search = query.trim().toLowerCase();
  const results = products.filter(({ name, slug }) => (name + " " + slug).toLowerCase().includes(search));
  const active = new Set(selected[provider] ?? []);
  function update(slugs: string[], checked: boolean) {
    setSelected(previous => {
      const next = new Set(previous[provider] ?? []);
      for (const slug of slugs) {
        if (checked) next.add(slug);
        else next.delete(slug);
      }
      return { ...previous, [provider]: [...next] };
    });
  }
  return <form className="gateway-installments" action={save}>
    <div className="admin-table-tools">
      <select aria-label="سرویس اقساطی" value={provider} onChange={event => setProvider(event.target.value as Provider)}>
        {Object.entries(providers).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      <input type="search" aria-label="جست‌وجوی کالا" placeholder="نام یا شناسهٔ کالا" value={query} onChange={event => setQuery(event.target.value)} />
      <strong aria-live="polite">{active.size.toLocaleString("fa-IR")} انتخاب‌شده</strong>
    </div>
    <div className="admin-table-tools">
      <button type="button" className="new-product-secondary" disabled={!results.length} onClick={() => update(results.map(item => item.slug), true)}>{search ? "انتخاب نتایج" : "انتخاب همه"}</button>
      <button type="button" className="new-product-secondary" disabled={!results.length} onClick={() => update(results.map(item => item.slug), false)}>{search ? "لغو انتخاب نتایج" : "لغو انتخاب همه"}</button>
    </div>
    <div className="gateway-installments__list" tabIndex={0} role="region" aria-label="نتایج کالا">
      {results.length ? results.map(({ slug, name }) => <label className="gateway-picker-row" key={slug}>
        <input type="checkbox" checked={active.has(slug)} onChange={event => update([slug], event.target.checked)} />
        {name}
      </label>) : <p className="admin-empty">کالایی پیدا نشد.</p>}
    </div>
    {(Object.keys(providers) as Provider[]).map(id => selected[id]?.map(slug => <input key={id + ":" + slug} type="hidden" name={id} value={slug} />))}
    <button className="admin-primary">ذخیرهٔ انتخاب هر دو سرویس</button>
  </form>;
}
