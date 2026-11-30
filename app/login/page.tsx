import type { Metadata } from "next";
import { LoginView } from "@/site/AuthViews";

export const metadata: Metadata = { title: "ورود", robots: { index: false } };

export default function Page() {
  return <LoginView />;
}
