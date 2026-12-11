"use client";

import { useState } from "react";

export function CopySeoAddress({ address }: { address: string }) {
  const [message, setMessage] = useState("");
  return <div className="seo-tool__address">
    <input dir="ltr" readOnly aria-label="نشانی روی دامنهٔ اصلی" value={address} onFocus={(event) => event.target.select()} />
    <button type="button" className="admin-primary" onClick={async () => {
      try { await navigator.clipboard.writeText(address); setMessage("کپی شد"); }
      catch { setMessage("نشانی را از کادر کپی کنید"); }
    }}>کپی</button>
    <small role="status">{message}</small>
  </div>;
}
