"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function EditorialRowActions({ edit, title, children, deleteAction }: {
  edit: string; title: string; children: ReactNode; deleteAction: (form: FormData) => Promise<void>;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target) && menu.current) menu.current.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  return <div className="editorial-row-actions" onKeyDown={(event) => {
    if (event.key === "Escape" && menu.current?.open) {
      menu.current.open = false;
      trigger.current?.focus();
    }
  }}>
    <a className="editorial-row-actions__edit" href={edit}>ویرایش</a>
    <details ref={menu}>
      <summary ref={trigger} aria-label={"گزینه‌های " + title}>⋯</summary>
      <div className="editorial-row-actions__options">{children}
        <button type="button" className="editorial-danger" onClick={() => {
          if (menu.current) menu.current.open = false;
          dialog.current?.showModal();
        }}>حذف</button>
      </div>
    </details>
    <dialog ref={dialog} className="editorial-confirm" aria-label="تأیید حذف" onClose={() => trigger.current?.focus()}>
      <h2>حذف این مورد؟</h2>
      <p>«{title}» از فهرست حذف خواهد شد.</p>
      <form action={deleteAction}>
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>انصراف</button>
        <button className="editorial-danger" name="confirm" value="yes">تأیید حذف</button>
      </form>
    </dialog>
  </div>;
}
