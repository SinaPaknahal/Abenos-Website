import type { Metadata } from "next";
import { LoginView } from "@/site/AuthViews";

export const metadata: Metadata = { title: "ورود", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ staffChat?: string }> }) {
  const { staffChat } = await searchParams;
  const staffDestination = staffChat === "inbox" ? "/admin/?view=chat" :
    staffChat && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(staffChat)
      ? "/admin/?view=chat&chat=" + staffChat : undefined;
  return <LoginView staffDestination={staffDestination} />;
}
