import type { Metadata } from "next";
import { CatalogView } from "@/site/CatalogView";

export const metadata: Metadata = { title: "فروشگاه تجهیزات تصفیه آب" };

export default function Page() {
  return <CatalogView />;
}
