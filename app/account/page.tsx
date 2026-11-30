import type { Metadata } from "next";
import { AccountView } from "@/site/AccountView";

export const metadata: Metadata = { title: "حساب کاربری", robots: { index: false } };

export default function Page() {
  return <AccountView />;
}
