"use client";
import { useState, useTransition } from "react";
import type { Category } from "@/content/products";
import { Icon } from "@/components/ui";
import { useNotification } from "@/components/Notifications";
import { normalizeFa } from "@/lib/format";
import { changeCategory } from "./categoryActions";

const number = new Intl.NumberFormat("fa-IR");

export function CategoryDesk({ categories, counts, enabled }: {
  categories: Category[];
  counts: Record<string, { total: number; subs: Record<string, number> }>;
  enabled: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string | undefined>(categories[0]?.id);
  const [query, setQuery] = useState("");
  const [subQuery, setSubQuery] = useState("");
  const [pending, startTransition] = useTransition();
  const notify = useNotification();
  const matches = (name: string, search: string) => normalizeFa(name).includes(normalizeFa(search.trim()));
  const visible = categories.filter((entry) => matches(entry.name, query));
  const selected = visible.find(({ id }) => id === selectedId) ?? visible[0];
  const visibleSubs = selected?.subs.filter(({ name }) => matches(name, subQuery)) ?? [];
  const count = selected ? counts[selected.id] : undefined;

  function run(form: HTMLFormElement, values: FormData) {
    if (pending) return;
    startTransition(async () => {
      try {
        const result = await changeCategory(values);
        notify({ key: "category-desk", tone: result.ok ? "success" : "error", message: result.message });
        if (result.ok) {
          form.reset();
          if (values.get("operation") === "add") setQuery("");
          setSelectedId(result.categoryId);
          setSubQuery("");
        }
      } catch {
        notify({ key: "category-desk", tone: "error", message: "ارتباط با سرور برقرار نشد." });
      }
    });
  }

  return <section className="admin-panel admin-category-desk" aria-busy={pending}>
    <form className="admin-table-tools" onSubmit={(event) => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      values.set("operation", "add");
      run(event.currentTarget, values);
    }}>
      <input name="name" aria-label="نام دستهٔ جدید" placeholder="نام دستهٔ جدید" required maxLength={100} disabled={!enabled || pending} />
      <button className="admin-primary" disabled={!enabled || pending}><Icon name="plus" aria-hidden="true" /> افزودن دسته</button>
    </form>
    <div className="admin-category-workspace">
      <section className="admin-category-pane" aria-label="دسته‌ها">
        <h2>دسته‌ها <small>{number.format(categories.length)}</small></h2>
        <input type="search" aria-label="جست‌وجوی دسته‌ها" placeholder="جست‌وجوی دسته‌ها" value={query} onChange={(event) => { setQuery(event.target.value); setSubQuery(""); }} />
        <ul className="admin-category-list">
          {visible.map((category) => <li key={category.id}>
            <button type="button" aria-pressed={selected?.id === category.id} onClick={() => { setSelectedId(category.id); setSubQuery(""); }}>
              <span>{category.name}</span><small>{number.format(category.subs.length)} زیردسته</small>
            </button>
          </li>)}
        </ul>
        {!visible.length && <p className="support-muted">{categories.length ? "دسته‌ای با این نام پیدا نشد." : "هنوز دسته‌ای ثبت نشده است."}</p>}
      </section>
      {selected && <section key={selected.id} className="admin-category-pane" aria-labelledby="selected-category-name">
        <header className="admin-category-heading">
          <div><h2 id="selected-category-name">{selected.name}</h2><small>{number.format(count?.total ?? 0)} محصول · {number.format(selected.subs.length)} زیردسته</small></div>
          <form onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData();
            values.set("operation", "delete");
            values.set("parent", selected.id);
            run(event.currentTarget, values);
          }}>
            <button className="new-product-secondary" disabled={!enabled || pending || !!count?.total} title={count?.total ? "ابتدا محصولات این دسته را جابه‌جا کنید" : undefined}>حذف دسته</button>
          </form>
        </header>
        <form className="admin-table-tools" onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          values.set("operation", "add-sub");
          values.set("parent", selected.id);
          run(event.currentTarget, values);
        }}>
          <input name="name" aria-label="نام زیردستهٔ جدید" placeholder="نام زیردستهٔ جدید" required maxLength={100} disabled={!enabled || pending} />
          <button className="new-product-secondary" disabled={!enabled || pending}>افزودن زیردسته</button>
        </form>
        {selected.subs.length > 0 && <input type="search" aria-label="جست‌وجوی زیردسته‌ها" placeholder="جست‌وجوی زیردسته‌ها" value={subQuery} onChange={(event) => setSubQuery(event.target.value)} />}
        <ul className="admin-category-sublist">
          {visibleSubs.map((sub) => {
            const total = count?.subs[sub.id] ?? 0;
            return <li key={sub.id}>
              <div><strong>{sub.name}</strong><small>{number.format(total)} محصول</small></div>
              <form onSubmit={(event) => {
                event.preventDefault();
                const values = new FormData();
                values.set("operation", "delete");
                values.set("parent", selected.id);
                values.set("child", sub.id);
                run(event.currentTarget, values);
              }}>
                <button className="new-product-secondary" aria-label={"حذف " + sub.name} disabled={!enabled || pending || total > 0} title={total ? "ابتدا محصولات این زیردسته را جابه‌جا کنید" : undefined}>حذف</button>
              </form>
            </li>;
          })}
        </ul>
        {!visibleSubs.length && <p className="support-muted">{selected.subs.length ? "زیردسته‌ای با این نام پیدا نشد." : "هنوز زیردسته‌ای ثبت نشده است."}</p>}
      </section>}
    </div>
  </section>;
}
