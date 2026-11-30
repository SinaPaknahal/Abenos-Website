import type { Metadata } from "next";
import { CartView } from "@/site/CartView";

export const metadata: Metadata = { title: "سبد خرید", robots: { index: false } };

export default function Page() {
  return <CartView />;
}
