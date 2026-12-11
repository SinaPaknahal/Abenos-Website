import type { ReactNode } from "react";

export function AdminTableCell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <td role="cell" className={className}>
    <span className="admin-cell-label" aria-hidden="true">{label}</span>
    <div className="admin-cell-value">{children}</div>
  </td>;
}
