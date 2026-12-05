import type { Metadata } from "next";
import { CheckoutView } from "@/site/CheckoutView";

export const metadata: Metadata = { title: "ثبت سفارش", robots: { index: false } };

export default function Page() {
  return <CheckoutView verifyOnServer />;
}
