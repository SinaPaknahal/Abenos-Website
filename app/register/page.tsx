import type { Metadata } from "next";
import { RegisterView } from "@/site/AuthViews";

export const metadata: Metadata = { title: "ثبت‌نام", robots: { index: false } };

export default function Page() {
  return <RegisterView />;
}
