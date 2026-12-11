"use client";
import { useEffect, useState } from "react";
import type { Order } from "./account";

export function useProformas(id?: string) {
  const [result, setResult] = useState<{ id?: string; orders: Order[]; error: boolean }>();
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/proformas/" + (id === undefined ? "" : "?id=" + encodeURIComponent(id)), { signal: abort.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok && response.status !== 404) throw Error("Proforma lookup failed");
        const { orders } = await response.json() as { orders: Order[] };
        if (!abort.signal.aborted) setResult({ id, orders, error: false });
      }).catch(() => { if (!abort.signal.aborted) setResult({ id, orders: [], error: true }); });
    return () => abort.abort();
  }, [id]);
  return result && result.id === id ? result : undefined;
}
